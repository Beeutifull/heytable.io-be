const asyncHandler = require('../middleware/asyncHandler');
const authService = require('../services/authService');
const { success, created } = require('../utils/response');

const authController = {
  register: asyncHandler(async (req, res) => {
    const result = await authService.register(req.body);
    return created(res, result);
  }),

  login: asyncHandler(async (req, res) => {
    const result = await authService.login(req.body);
    return success(res, result);
  }),

  me: asyncHandler(async (req, res) => {
    const restaurant = await authService.getMe(req.user.restaurantId);
    return success(res, restaurant);
  })
};

module.exports = authController;
