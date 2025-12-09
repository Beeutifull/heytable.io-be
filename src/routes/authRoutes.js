const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authenticate = require('../middleware/authenticate');
const validate = require('../middleware/validate');
const { authLimiter } = require('../middleware/rateLimit');
const {
  initiateRegisterSchema,
  completeRegisterSchema,
  verifyTokenSchema,
  loginSchema
} = require('../validators/authValidator');

// Registracija - dve faze
router.post(
  '/register',
  authLimiter,
  validate(initiateRegisterSchema),
  authController.initiateRegistration
);
router.post(
  '/complete-registration',
  authLimiter,
  validate(completeRegisterSchema),
  authController.completeRegistration
);
router.get('/verify-token/:token', validate(verifyTokenSchema), authController.verifyToken);

// Login
router.post('/login', authLimiter, validate(loginSchema), authController.login);

// Logout
router.post('/logout', authController.logout);

// Trenutni korisnik
router.get('/me', authenticate, authController.me);

module.exports = router;
