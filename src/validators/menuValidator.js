const { z } = require('zod');

const createMenuItemSchema = z.object({
  body: z.object({
    name: z
      .string()
      .trim()
      .min(1, 'Name is required')
      .max(100, 'Name must be less than 100 characters'),
    price: z.number().int('Price must be an integer').min(0, 'Price must be positive'),
    aliases: z.array(z.string().trim()).optional().default([]),
    modifiers: z.array(z.string().trim()).optional().default([]),
    isAvailable: z.boolean().optional().default(true),
    sortOrder: z.number().int().optional().default(0)
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional()
});

const updateMenuItemSchema = z.object({
  body: z.object({
    name: z
      .string()
      .trim()
      .min(1, 'Name is required')
      .max(100, 'Name must be less than 100 characters')
      .optional(),
    price: z.number().int('Price must be an integer').min(0, 'Price must be positive').optional(),
    aliases: z.array(z.string().trim()).optional(),
    modifiers: z.array(z.string().trim()).optional(),
    isAvailable: z.boolean().optional(),
    sortOrder: z.number().int().optional()
  }),
  query: z.object({}).optional(),
  params: z.object({
    id: z.string().uuid('Invalid menu item ID')
  })
});

const menuItemIdSchema = z.object({
  body: z.object({}).optional(),
  query: z.object({}).optional(),
  params: z.object({
    id: z.string().uuid('Invalid menu item ID')
  })
});

module.exports = {
  createMenuItemSchema,
  updateMenuItemSchema,
  menuItemIdSchema
};
