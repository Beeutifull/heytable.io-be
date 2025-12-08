const { z } = require('zod');

const createTableSchema = z.object({
  body: z.object({
    tableNumber: z
      .string()
      .trim()
      .min(1, 'Table number is required')
      .max(20, 'Table number must be less than 20 characters')
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional()
});

const updateTableSchema = z.object({
  body: z.object({
    tableNumber: z
      .string()
      .trim()
      .min(1, 'Table number is required')
      .max(20, 'Table number must be less than 20 characters')
      .optional(),
    isActive: z.boolean().optional()
  }),
  query: z.object({}).optional(),
  params: z.object({
    id: z.string().uuid('Invalid table ID')
  })
});

const tableIdSchema = z.object({
  body: z.object({}).optional(),
  query: z.object({}).optional(),
  params: z.object({
    id: z.string().uuid('Invalid table ID')
  })
});

module.exports = {
  createTableSchema,
  updateTableSchema,
  tableIdSchema
};
