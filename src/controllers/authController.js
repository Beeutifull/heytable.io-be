const asyncHandler = require('../middleware/asyncHandler');
const authService = require('../services/authService');
const { success, created } = require('../utils/response');

const authController = {
  // Inicira registraciju - šalje verifikacioni email
  initiateRegistration: asyncHandler(async (req, res) => {
    const result = await authService.initiateRegistration(req.body);
    return success(res, result);
  }),

  // Završava registraciju - kreira nalog sa passwordom
  completeRegistration: asyncHandler(async (req, res) => {
    const result = await authService.completeRegistration(req.body);
    return created(res, result);
  }),

  // Verifikuje token pre prikazivanja forme za password
  verifyToken: asyncHandler(async (req, res) => {
    const result = await authService.verifyToken(req.params.token);
    return success(res, result);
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
