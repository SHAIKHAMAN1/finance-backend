const Joi = require('joi');

const createRecordSchema = Joi.object({
  amount: Joi.number().positive().precision(2).required().messages({
    'number.positive': 'Amount must be greater than 0',
    'any.required': 'Amount is required',
  }),
  type: Joi.string().valid('income', 'expense').required().messages({
    'any.only': 'Type must be either income or expense',
    'any.required': 'Type is required',
  }),
  category: Joi.string().trim().lowercase().max(100).required().messages({
    'any.required': 'Category is required',
  }),
  date: Joi.date().iso().max('now').default(() => new Date()).messages({
    'date.max': 'Date cannot be in the future',
    'date.format': 'Date must be in ISO format (YYYY-MM-DD)',
  }),
  note: Joi.string().trim().max(500).allow('').default(''),
});

const updateRecordSchema = Joi.object({
  amount: Joi.number().positive().precision(2),
  type: Joi.string().valid('income', 'expense'),
  category: Joi.string().trim().lowercase().max(100),
  date: Joi.date().iso().max('now'),
  note: Joi.string().trim().max(500).allow(''),
}).min(1).messages({
  'object.min': 'At least one field must be provided for update',
});

const recordQuerySchema = Joi.object({
  type: Joi.string().valid('income', 'expense'),
  category: Joi.string().trim().lowercase(),
  startDate: Joi.date().iso(),
  endDate: Joi.date().iso().min(Joi.ref('startDate')),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  sort: Joi.string().valid('date', '-date', 'amount', '-amount').default('-date'),
  search: Joi.string().trim().max(100),
}).messages({
  'date.min': 'End date must be after start date',
});

module.exports = { createRecordSchema, updateRecordSchema, recordQuerySchema };
