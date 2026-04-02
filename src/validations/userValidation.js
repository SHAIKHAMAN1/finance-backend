const Joi = require('joi');

const updateUserSchema = Joi.object({
  name: Joi.string().min(2).max(100).trim(),
  role: Joi.string().valid('viewer', 'analyst', 'admin'),
  isActive: Joi.boolean(),
}).min(1).messages({
  'object.min': 'At least one field must be provided for update',
});

const assignRoleSchema = Joi.object({
  role: Joi.string().valid('viewer', 'analyst', 'admin').required().messages({
    'any.only': 'Role must be one of: viewer, analyst, admin',
    'any.required': 'Role is required',
  }),
});

module.exports = { updateUserSchema, assignRoleSchema };
