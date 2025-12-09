const asyncHandler = require('../middleware/asyncHandler');
const authService = require('../services/authService');
const { success, created } = require('../utils/response');
const env = require('../config/env');

// Helper za setovanje auth cookie-ja
const setAuthCookie = (res, token) => {
  res.cookie(env.cookie.name, token, {
    ...env.cookie.options,
    maxAge: env.cookie.maxAge
  });
};

// Helper za brisanje auth cookie-ja
const clearAuthCookie = (res) => {
  res.clearCookie(env.cookie.name, env.cookie.options);
};

const authController = {
  // Inicira registraciju - šalje verifikacioni email
  initiateRegistration: asyncHandler(async (req, res) => {
    const result = await authService.initiateRegistration(req.body);
    return success(res, result);
  }),

  // Završava registraciju - kreira nalog sa passwordom
  completeRegistration: asyncHandler(async (req, res) => {
    const { token, restaurant } = await authService.completeRegistration(req.body);
    setAuthCookie(res, token);
    return created(res, { restaurant });
  }),

  // Verifikuje token pre prikazivanja forme za password
  verifyToken: asyncHandler(async (req, res) => {
    const result = await authService.verifyToken(req.params.token);
    return success(res, result);
  }),

  login: asyncHandler(async (req, res) => {
    const { token, restaurant } = await authService.login(req.body);
    setAuthCookie(res, token);
    return success(res, { restaurant });
  }),

  logout: asyncHandler(async (req, res) => {
    clearAuthCookie(res);
    return success(res, { message: 'Logged out successfully' });
  }),

  me: asyncHandler(async (req, res) => {
    const restaurant = await authService.getMe(req.user.restaurantId);
    return success(res, restaurant);
  })
};

module.exports = authController;
