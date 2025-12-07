const { z } = require('zod');

const registerSchema = z.object({
  body: z.object({
    name: z.string()
      .min(2, 'Restaurant name must be at least 2 characters')
      .max(100, 'Restaurant name must be less than 100 characters'),
    email: z.string()
      .email('Invalid email address'),
    password: z.string()
      .min(8, 'Password must be at least 8 characters')
      .max(100, 'Password must be less than 100 characters')
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional()
});

const loginSchema = z.object({
  body: z.object({
    email: z.string()
      .email('Invalid email address'),
    password: z.string()
      .min(1, 'Password is required')
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional()
});

module.exports = {
  registerSchema,
  loginSchema
};
