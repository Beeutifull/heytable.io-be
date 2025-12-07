const { AppError } = require('../utils/AppError');
const logger = require('../utils/logger');
const { error } = require('../utils/response');

const errorHandler = (err, req, res, next) => {
  // Ako je response već poslat, prosledi grešku Express-u
  if (res.headersSent) {
    return next(err);
  }

  // AppError - očekivane greške
  if (err instanceof AppError) {
    return error(res, err.message, err.statusCode, err.code);
  }

  // Prisma greške
  if (err.code === 'P2002') {
    // Unique constraint violation
    const field = err.meta?.target?.[0] || 'field';
    return error(res, `${field} already exists`, 409, 'ALREADY_EXISTS');
  }

  if (err.code === 'P2025') {
    // Record not found
    return error(res, 'Resource not found', 404, 'NOT_FOUND');
  }

  // Zod validation greške
  if (err.name === 'ZodError') {
    const message = err.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ');
    return error(res, message, 400, 'VALIDATION_ERROR');
  }

  // JWT greške
  if (err.name === 'JsonWebTokenError') {
    return error(res, 'Invalid token', 401, 'UNAUTHORIZED');
  }

  if (err.name === 'TokenExpiredError') {
    return error(res, 'Token expired', 401, 'TOKEN_EXPIRED');
  }

  // Neočekivane greške - logguj i vrati generičku poruku
  logger.error('Unexpected error:', err);

  const message = process.env.NODE_ENV === 'development'
    ? err.message
    : 'Internal server error';

  return error(res, message, 500, 'INTERNAL_ERROR');
};

module.exports = errorHandler;
