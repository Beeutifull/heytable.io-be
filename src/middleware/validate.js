const { AppError, ErrorCodes } = require('../utils/AppError');

const validate = (schema) => (req, res, next) => {
  try {
    const result = schema.safeParse({
      body: req.body,
      query: req.query,
      params: req.params
    });

    if (!result.success) {
      const message = result.error.errors
        .map((e) => `${e.path.slice(1).join('.')}: ${e.message}`)
        .join(', ');
      throw new AppError(message, 400, ErrorCodes.VALIDATION_ERROR);
    }

    // Zameni originalne vrednosti sa parsiranim (type coercion, defaults, itd.)
    req.body = result.data.body;
    req.query = result.data.query;
    req.params = result.data.params;

    next();
  } catch (err) {
    next(err);
  }
};

module.exports = validate;
