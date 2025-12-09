const asyncHandler = require('../middleware/asyncHandler');
const menuService = require('../services/menuService');
const cloudinaryService = require('../services/cloudinaryService');
const { success, created, noContent } = require('../utils/response');
const { AppError } = require('../utils/AppError');

const menuController = {
  getAll: asyncHandler(async (req, res) => {
    const items = await menuService.getAll(req.user.restaurantId);
    return success(res, items);
  }),

  create: asyncHandler(async (req, res) => {
    const item = await menuService.create(req.user.restaurantId, req.body);
    return created(res, item);
  }),

  update: asyncHandler(async (req, res) => {
    const item = await menuService.update(req.user.restaurantId, req.params.id, req.body);
    return success(res, item);
  }),

  delete: asyncHandler(async (req, res) => {
    await menuService.delete(req.user.restaurantId, req.params.id);
    return noContent(res);
  }),

  toggleAvailability: asyncHandler(async (req, res) => {
    const item = await menuService.toggleAvailability(req.user.restaurantId, req.params.id);
    return success(res, item);
  }),

  bulkImport: asyncHandler(async (req, res) => {
    const result = await menuService.bulkImport(req.user.restaurantId, req.body.items);
    return created(res, result);
  }),

  uploadImage: asyncHandler(async (req, res) => {
    if (!req.file) {
      throw AppError.badRequest('No image file provided');
    }

    const result = await cloudinaryService.uploadImage(
      req.file.buffer,
      `menu-items/${req.user.restaurantId}`
    );

    return success(res, { imageUrl: result.url });
  })
};

module.exports = menuController;
