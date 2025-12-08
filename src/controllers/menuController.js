const asyncHandler = require('../middleware/asyncHandler');
const menuService = require('../services/menuService');
const { success, created, noContent } = require('../utils/response');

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
  })
};

module.exports = menuController;
