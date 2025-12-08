const { z } = require('zod');

// Inicijalna registracija - samo email i ime
const initiateRegisterSchema = z.object({
  body: z.object({
    name: z
      .string()
      .trim()
      .min(2, 'Restaurant name must be at least 2 characters')
      .max(100, 'Restaurant name must be less than 100 characters'),
    email: z.string().trim().toLowerCase().email('Invalid email address')
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional()
});

// Završetak registracije - token i password
const completeRegisterSchema = z.object({
  body: z.object({
    token: z.string().min(1, 'Token is required'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(100, 'Password must be less than 100 characters')
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional()
});

// Verifikacija tokena
const verifyTokenSchema = z.object({
  body: z.object({}).optional(),
  query: z.object({}).optional(),
  params: z.object({
    token: z.string().min(1, 'Token is required')
  })
});

const loginSchema = z.object({
  body: z.object({
    email: z.string().trim().toLowerCase().email('Invalid email address'),
    password: z.string().min(1, 'Password is required')
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional()
});

module.exports = {
  initiateRegisterSchema,
  completeRegisterSchema,
  verifyTokenSchema,
  loginSchema
};
