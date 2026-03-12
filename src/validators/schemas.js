const Joi = require('joi');

const registerSchema = Joi.object({
  name: Joi.string().required().min(2).max(50),
  email: Joi.string().email().required(),
  password: Joi.string().required().min(6).max(255),
  confirmPassword: Joi.string().valid(Joi.ref('password')).required(),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

const updateProfileSchema = Joi.object({
  name: Joi.string().max(100),
  phone: Joi.string().pattern(/^[0-9\-\+\(\) ]+$/).allow(''),
  avatar: Joi.string().uri().allow(''),
  address: Joi.object({
    street: Joi.string().max(100).allow(''),
    city: Joi.string().max(50).allow(''),
    state: Joi.string().max(50).allow(''),
    zip: Joi.string().max(20).allow(''),
    country: Joi.string().max(50).allow(''),
  }),
});

const deleteAccountSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
  reason: Joi.string().max(500),
});

const deleteUserSchema = Joi.object({
  reason: Joi.string().max(500),
});

const getUsersSchema = Joi.object({
  status: Joi.string().valid('active', 'inactive').insensitive(),
  role: Joi.string().valid('user', 'admin').insensitive(),
  search: Joi.string(),
  page: Joi.number().min(1),
  limit: Joi.number().min(1).max(100),
});

const validate = (schema, data) => {
  return schema.validate(data, {
    abortEarly: false,
    stripUnknown: true,
  });
};

module.exports = {
  registerSchema,
  loginSchema,
  updateProfileSchema,
  deleteAccountSchema,
  deleteUserSchema,
  getUsersSchema,
  validate,
};
