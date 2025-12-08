const express = require('express');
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

// Sve rute zahtevaju autentifikaciju
router.use(authenticate);

router.get('/', menuController.getAll);
router.post('/', validate(createMenuItemSchema), menuController.create);
router.post('/import', validate(bulkImportMenuSchema), menuController.bulkImport);
router.put('/:id', validate(updateMenuItemSchema), menuController.update);
router.delete('/:id', validate(menuItemIdSchema), menuController.delete);
router.patch('/:id/toggle', validate(menuItemIdSchema), menuController.toggleAvailability);

module.exports = router;
