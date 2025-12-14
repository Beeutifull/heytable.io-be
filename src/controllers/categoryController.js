const categoryService = require('../services/categoryService');
const asyncHandler = require('../middleware/asyncHandler');
const { success, created } = require('../utils/response');

const categoryController = {
  getAll: asyncHandler(async (req, res) => {
    const categories = await categoryService.getAllCategories(req.user.restaurantId);
    return success(res, categories);
  }),

  getById: asyncHandler(async (req, res) => {
    const category = await categoryService.getCategoryById(req.user.restaurantId, req.params.id);
    return success(res, category);
  }),

  create: asyncHandler(async (req, res) => {
    const category = await categoryService.createCategory(req.user.restaurantId, req.body);
    return created(res, category);
  }),

  update: asyncHandler(async (req, res) => {
    const category = await categoryService.updateCategory(
      req.user.restaurantId,
      req.params.id,
      req.body
    );
    return success(res, category);
  }),

  delete: asyncHandler(async (req, res) => {
    await categoryService.deleteCategory(req.user.restaurantId, req.params.id);
    return success(res, { message: 'Category deleted' });
  }),

  reorder: asyncHandler(async (req, res) => {
    const categories = await categoryService.reorderCategories(
      req.user.restaurantId,
      req.body.orderedIds
    );
    return success(res, categories);
  })
};

module.exports = categoryController;
