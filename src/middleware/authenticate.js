const jwt = require('jsonwebtoken');
const { AppError, ErrorCodes } = require('../utils/AppError');
const env = require('../config/env');

const authenticate = (req, res, next) => {
  try {
    // Pokusaj da nadje token iz cookie-ja PRVO, zatim iz Authorization headera
    let token = req.cookies?.[env.cookie.name];

    // Fallback na Authorization header (za API klijente)
    if (!token) {
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        token = authHeader.split(' ')[1];
      }
    }

    if (!token) {
      throw AppError.unauthorized('No token provided');
    }

    const decoded = jwt.verify(token, env.jwt.secret);

    req.user = {
      restaurantId: decoded.restaurantId,
      email: decoded.email
    };

    next();
  } catch (err) {
    if (err instanceof AppError) {
      return next(err);
    }
    if (err.name === 'TokenExpiredError') {
      return next(new AppError('Token expired', 401, ErrorCodes.TOKEN_EXPIRED));
    }
    return next(AppError.unauthorized('Invalid token'));
  }
};

module.exports = authenticate;
