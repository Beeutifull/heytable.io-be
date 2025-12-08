const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const authenticate = require('../middleware/authenticate');
const validate = require('../middleware/validate');
const {
  createCategorySchema,
  updateCategorySchema,
  categoryIdSchema,
  reorderCategoriesSchema
} = require('../validators/categoryValidator');

// All routes require authentication
router.use(authenticate);

// GET /api/categories - List all categories
router.get('/', categoryController.getAll);

// GET /api/categories/:id - Get single category
router.get('/:id', validate(categoryIdSchema), categoryController.getById);

// POST /api/categories - Create category
router.post('/', validate(createCategorySchema), categoryController.create);

// PUT /api/categories/:id - Update category
router.put('/:id', validate(updateCategorySchema), categoryController.update);

// DELETE /api/categories/:id - Delete category
router.delete('/:id', validate(categoryIdSchema), categoryController.delete);

// PATCH /api/categories/reorder - Reorder categories
router.patch('/reorder', validate(reorderCategoriesSchema), categoryController.reorder);

module.exports = router;
