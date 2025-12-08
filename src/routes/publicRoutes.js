const express = require('express');
const multer = require('multer');
const path = require('path');
const router = express.Router();
const publicController = require('../controllers/publicController');
const { publicLimiter } = require('../middleware/rateLimit');
const validate = require('../middleware/validate');
const {
  getTableInfoSchema,
  createOrderSchema,
  callWaiterSchema,
  parseOrderSchema
} = require('../validators/publicValidator');

// Multer konfiguracija za audio upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../../uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, uniqueSuffix);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 25 * 1024 * 1024 // 25MB max (Whisper limit)
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'audio/webm',
      'audio/mp3',
      'audio/mpeg',
      'audio/mp4',
      'audio/wav',
      'audio/ogg',
      'audio/flac',
      'audio/m4a'
    ];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid audio format'), false);
    }
  }
});

// Javni endpointi sa rate limitingom i validacijom
router.get('/:token', publicLimiter, validate(getTableInfoSchema), publicController.getTableInfo);
router.post(
  '/:token/order',
  publicLimiter,
  validate(createOrderSchema),
  publicController.createOrder
);
router.post('/:token/call', publicLimiter, validate(callWaiterSchema), publicController.callWaiter);
router.post(
  '/:token/parse',
  publicLimiter,
  validate(parseOrderSchema),
  publicController.parseOrder
);

// Transkripcija audio fajla
router.post('/transcribe', publicLimiter, upload.single('audio'), publicController.transcribe);

module.exports = router;
