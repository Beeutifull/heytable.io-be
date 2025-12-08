const categoryService = require('../services/categoryService');
const asyncHandler = require('../middleware/asyncHandler');
const { success } = require('../utils/response');

const categoryController = {
  getAll: asyncHandler(async (req, res) => {
    const categories = await categoryService.getAllCategories(req.user.restaurantId);
    res.json(success(categories));
  }),

  getById: asyncHandler(async (req, res) => {
    const category = await categoryService.getCategoryById(req.user.restaurantId, req.params.id);
    res.json(success(category));
  }),

  create: asyncHandler(async (req, res) => {
    const category = await categoryService.createCategory(req.user.restaurantId, req.body);
    res.status(201).json(success(category));
  }),

  update: asyncHandler(async (req, res) => {
    const category = await categoryService.updateCategory(
      req.user.restaurantId,
      req.params.id,
      req.body
    );
    res.json(success(category));
  }),

  delete: asyncHandler(async (req, res) => {
    await categoryService.deleteCategory(req.user.restaurantId, req.params.id);
    res.json(success({ message: 'Category deleted' }));
  }),

  reorder: asyncHandler(async (req, res) => {
    const categories = await categoryService.reorderCategories(
      req.user.restaurantId,
      req.body.orderedIds
    );
    res.json(success(categories));
  })
};

module.exports = categoryController;
