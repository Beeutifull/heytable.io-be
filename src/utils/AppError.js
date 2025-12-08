const ErrorCodes = {
  // Auth errors (401, 403)
  UNAUTHORIZED: 'UNAUTHORIZED',
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  TOKEN_EXPIRED: 'TOKEN_EXPIRED',
  FORBIDDEN: 'FORBIDDEN',

  // Validation errors (400)
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  INVALID_INPUT: 'INVALID_INPUT',

  // Not found (404)
  NOT_FOUND: 'NOT_FOUND',
  RESTAURANT_NOT_FOUND: 'RESTAURANT_NOT_FOUND',
  TABLE_NOT_FOUND: 'TABLE_NOT_FOUND',
  ORDER_NOT_FOUND: 'ORDER_NOT_FOUND',
  MENU_ITEM_NOT_FOUND: 'MENU_ITEM_NOT_FOUND',
  WAITER_CALL_NOT_FOUND: 'WAITER_CALL_NOT_FOUND',
  PENDING_REGISTRATION_NOT_FOUND: 'PENDING_REGISTRATION_NOT_FOUND',

  // Conflict (409)
  ALREADY_EXISTS: 'ALREADY_EXISTS',
  EMAIL_TAKEN: 'EMAIL_TAKEN',
  SLUG_TAKEN: 'SLUG_TAKEN',
  REGISTRATION_TOKEN_EXPIRED: 'REGISTRATION_TOKEN_EXPIRED',

  // Rate limit (429)
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',

  // Server errors (500)
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  AI_SERVICE_ERROR: 'AI_SERVICE_ERROR',
  DATABASE_ERROR: 'DATABASE_ERROR',
  EMAIL_SERVICE_ERROR: 'EMAIL_SERVICE_ERROR',
  TRANSCRIPTION_ERROR: 'TRANSCRIPTION_ERROR',
  ORDER_PARSING_ERROR: 'ORDER_PARSING_ERROR'
};

class AppError extends Error {
  constructor(message, statusCode = 500, code = ErrorCodes.INTERNAL_ERROR) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }

  static badRequest(message, code = ErrorCodes.INVALID_INPUT) {
    return new AppError(message, 400, code);
  }

  static unauthorized(message = 'Unauthorized', code = ErrorCodes.UNAUTHORIZED) {
    return new AppError(message, 401, code);
  }

  static forbidden(message = 'Forbidden', code = ErrorCodes.FORBIDDEN) {
    return new AppError(message, 403, code);
  }

  static notFound(message = 'Resource not found', code = ErrorCodes.NOT_FOUND) {
    return new AppError(message, 404, code);
  }

  static conflict(message, code = ErrorCodes.ALREADY_EXISTS) {
    return new AppError(message, 409, code);
  }

  static tooManyRequests(message = 'Too many requests', code = ErrorCodes.RATE_LIMIT_EXCEEDED) {
    return new AppError(message, 429, code);
  }

  static internal(message = 'Internal server error', code = ErrorCodes.INTERNAL_ERROR) {
    return new AppError(message, 500, code);
  }
}

module.exports = { AppError, ErrorCodes };
