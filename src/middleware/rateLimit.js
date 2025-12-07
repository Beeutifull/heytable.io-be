const rateLimit = require('express-rate-limit');
const env = require('../config/env');

// Rate limiter za javne endpoint-e (po table tokenu)
const publicLimiter = rateLimit({
  windowMs: env.rateLimit.windowMs,
  max: env.rateLimit.maxRequests,
  keyGenerator: (req) => req.params.token || req.ip,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many requests, please try again later'
    }
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Rate limiter za auth endpoint-e (po IP)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minuta
  max: 10, // 10 pokušaja
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many login attempts, please try again later'
    }
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Generalni rate limiter
const generalLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minut
  max: 100, // 100 zahteva po minutu
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many requests'
    }
  },
  standardHeaders: true,
  legacyHeaders: false
});

module.exports = {
  publicLimiter,
  authLimiter,
  generalLimiter
};
