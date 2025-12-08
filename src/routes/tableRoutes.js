const express = require('express');
const router = express.Router();
const tableController = require('../controllers/tableController');
const authenticate = require('../middleware/authenticate');
const validate = require('../middleware/validate');
const {
  createTableSchema,
  updateTableSchema,
  tableIdSchema,
  bulkImportTablesSchema
} = require('../validators/tableValidator');

// Sve rute zahtevaju autentifikaciju
router.use(authenticate);

router.get('/', tableController.getAll);
router.post('/', validate(createTableSchema), tableController.create);
router.post('/import', validate(bulkImportTablesSchema), tableController.bulkImport);
router.put('/:id', validate(updateTableSchema), tableController.update);
router.delete('/:id', validate(tableIdSchema), tableController.delete);
router.post('/:id/reset-token', validate(tableIdSchema), tableController.resetToken);
router.get('/qr-codes', tableController.getAllQRCodes);
router.get('/:id/qr', validate(tableIdSchema), tableController.getQRCode);

module.exports = router;
