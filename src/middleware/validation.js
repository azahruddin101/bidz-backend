const { validate } = require('../validators/schemas');

const validationMiddleware = (schema) => {
  return (req, res, next) => {
    const { error, value } = validate(schema, req.body);

    if (error) {
      const errors = error.details.map((detail) => ({
        field: detail.path.join('.'),
        message: detail.message,
      }));
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors,
      });
    }

    req.body = value;
    next();
  };
};

module.exports = validationMiddleware;
