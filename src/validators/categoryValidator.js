const { z } = require('zod');

const createCategorySchema = z.object({
  body: z.object({
    name: z
      .string()
      .trim()
      .min(1, 'Category name is required')
      .max(50, 'Category name must be less than 50 characters')
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional()
});

const updateCategorySchema = z.object({
  body: z.object({
    name: z
      .string()
      .trim()
      .min(1, 'Category name is required')
      .max(50, 'Category name must be less than 50 characters')
  }),
  query: z.object({}).optional(),
  params: z.object({
    id: z.string().uuid('Invalid category ID')
  })
});

const categoryIdSchema = z.object({
  body: z.object({}).optional(),
  query: z.object({}).optional(),
  params: z.object({
    id: z.string().uuid('Invalid category ID')
  })
});

const reorderCategoriesSchema = z.object({
  body: z.object({
    orderedIds: z
      .array(z.string().uuid('Invalid category ID'))
      .min(1, 'At least one category ID is required')
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional()
});

module.exports = {
  createCategorySchema,
  updateCategorySchema,
  categoryIdSchema,
  reorderCategoriesSchema
};
