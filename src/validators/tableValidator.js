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

const importTableSchema = z.object({
  tableNumber: z
    .string()
    .trim()
    .min(1, 'Table number is required')
    .max(20, 'Table number must be less than 20 characters'),
  isActive: z.boolean().optional().default(true)
});

const bulkImportTablesSchema = z.object({
  body: z.object({
    tables: z
      .array(importTableSchema)
      .min(1, 'At least one table is required')
      .max(200, 'Maximum 200 tables per import')
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional()
});

module.exports = {
  createTableSchema,
  updateTableSchema,
  tableIdSchema,
  bulkImportTablesSchema
};
