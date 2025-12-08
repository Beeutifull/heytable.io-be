const { z } = require('zod');

const orderStatusSchema = z.object({
  body: z.object({
    status: z.enum(['confirmed', 'preparing', 'completed', 'cancelled'], {
      errorMap: () => ({
        message: 'Invalid status. Must be: confirmed, preparing, completed, or cancelled'
      })
    })
  }),
  query: z.object({}).optional(),
  params: z.object({
    id: z.string().uuid('Invalid order ID')
  })
});

const orderQuerySchema = z.object({
  body: z.object({}).optional(),
  query: z.object({
    status: z.enum(['pending', 'confirmed', 'preparing', 'completed', 'cancelled']).optional(),
    limit: z.coerce.number().int().min(1).max(100).optional().default(50),
    offset: z.coerce.number().int().min(0).optional().default(0)
  }),
  params: z.object({}).optional()
});

const orderIdSchema = z.object({
  body: z.object({}).optional(),
  query: z.object({}).optional(),
  params: z.object({
    id: z.string().uuid('Invalid order ID')
  })
});

// Waiter call schemas
const waiterCallIdSchema = z.object({
  body: z.object({}).optional(),
  query: z.object({}).optional(),
  params: z.object({
    id: z.string().uuid('Invalid waiter call ID')
  })
});

const waiterCallQuerySchema = z.object({
  body: z.object({}).optional(),
  query: z.object({
    status: z.enum(['pending', 'acknowledged']).optional(),
    limit: z.coerce.number().int().min(1).max(100).optional().default(50),
    offset: z.coerce.number().int().min(0).optional().default(0)
  }),
  params: z.object({}).optional()
});

module.exports = {
  orderStatusSchema,
  orderQuerySchema,
  orderIdSchema,
  waiterCallIdSchema,
  waiterCallQuerySchema
};
