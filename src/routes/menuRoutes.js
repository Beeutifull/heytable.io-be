const express = require('express');
const multer = require('multer');
const router = express.Router();
const menuController = require('../controllers/menuController');
const authenticate = require('../middleware/authenticate');
const validate = require('../middleware/validate');
const {
  createMenuItemSchema,
  updateMenuItemSchema,
  menuItemIdSchema,
  bulkImportMenuSchema
} = require('../validators/menuValidator');

// Multer config za upload slika (max 5MB)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only JPEG, PNG, WebP and GIF are allowed.'));
    }
  }
});

// Sve rute zahtevaju autentifikaciju
router.use(authenticate);

router.get('/', menuController.getAll);
router.post('/', validate(createMenuItemSchema), menuController.create);
router.post('/import', validate(bulkImportMenuSchema), menuController.bulkImport);
router.post('/upload-image', upload.single('image'), menuController.uploadImage);
router.put('/:id', validate(updateMenuItemSchema), menuController.update);
router.delete('/:id', validate(menuItemIdSchema), menuController.delete);
router.patch('/:id/toggle', validate(menuItemIdSchema), menuController.toggleAvailability);

module.exports = router;
