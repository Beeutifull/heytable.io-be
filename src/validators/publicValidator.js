const { z } = require('zod');

// GET /:token - dobijanje info o stolu
const getTableInfoSchema = z.object({
  params: z.object({
    token: z.string().min(10, 'Invalid token').max(20, 'Invalid token')
  })
});

// POST /:token/order - kreiranje narudžbine
const createOrderSchema = z.object({
  params: z.object({
    token: z.string().min(10, 'Invalid token').max(20, 'Invalid token')
  }),
  body: z.object({
    items: z
      .array(
        z.object({
          id: z.string().uuid('Invalid item ID'),
          quantity: z
            .number()
            .int('Quantity must be a whole number')
            .min(1, 'Quantity must be at least 1')
            .max(100, 'Quantity cannot exceed 100'),
          note: z.string().trim().max(200, 'Note is too long').optional().nullable()
        })
      )
      .min(1, 'At least one item is required'),
    transcript: z.string().trim().max(5000, 'Transcript is too long').optional()
  })
});

// POST /:token/call - poziv konobara
const callWaiterSchema = z.object({
  params: z.object({
    token: z.string().min(10, 'Invalid token').max(20, 'Invalid token')
  }),
  body: z
    .object({
      message: z.string().trim().max(500, 'Message is too long').optional()
    })
    .optional()
    .default({})
});

// POST /:token/parse - parsiranje narudžbine glasom
const parseOrderSchema = z.object({
  params: z.object({
    token: z.string().min(10, 'Invalid token').max(20, 'Invalid token')
  }),
  body: z.object({
    transcript: z
      .string()
      .trim()
      .min(1, 'Transcript is required')
      .max(5000, 'Transcript is too long')
  })
});

// POST /transcribe - nema body validaciju jer je multipart/form-data
// Token se šalje kao query param
const transcribeSchema = z.object({
  query: z.object({
    token: z.string().min(10, 'Invalid token').max(20, 'Invalid token')
  })
});

module.exports = {
  getTableInfoSchema,
  createOrderSchema,
  callWaiterSchema,
  parseOrderSchema,
  transcribeSchema
};
