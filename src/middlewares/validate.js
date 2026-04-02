const { sendError } = require('../utils/apiResponse');

/**
 * Joi validation middleware factory
 * @param {Object} schema - Joi schema to validate against
 * @param {'body'|'query'|'params'} source - Which part of req to validate
 */
const validate = (schema, source = 'body') => (req, res, next) => {
  const { error, value } = schema.validate(req[source], {
    abortEarly: false,
    stripUnknown: true,
    convert: true,
  });

  if (error) {
    const errors = error.details.map((d) => ({
      field: d.path.join('.'),
      message: d.message.replace(/['"]/g, ''),
    }));
    return sendError(res, 400, 'Validation failed', errors);
  }

  req[source] = value;
  next();
};

module.exports = validate;
