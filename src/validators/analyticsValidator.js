const { z } = require('zod');

const periodEnum = z.enum(['today', 'week', 'month', 'custom'], {
  errorMap: () => ({
    message: 'Invalid period. Must be: today, week, month, or custom'
  })
});

const summarySchema = z.object({
  body: z.object({}).optional(),
  query: z
    .object({
      period: periodEnum.default('today'),
      startDate: z.string().datetime().optional(),
      endDate: z.string().datetime().optional()
    })
    .refine(
      (data) => {
        if (data.period === 'custom') {
          return data.startDate && data.endDate;
        }
        return true;
      },
      { message: 'startDate and endDate are required for custom period' }
    ),
  params: z.object({}).optional()
});

const topItemsSchema = z.object({
  body: z.object({}).optional(),
  query: z.object({
    period: periodEnum.default('month'),
    limit: z.coerce.number().int().min(1).max(20).default(5)
  }),
  params: z.object({}).optional()
});

const hourlySchema = z.object({
  body: z.object({}).optional(),
  query: z.object({
    period: periodEnum.default('week')
  }),
  params: z.object({}).optional()
});

const voiceStatsSchema = z.object({
  body: z.object({}).optional(),
  query: z.object({
    period: periodEnum.default('month')
  }),
  params: z.object({}).optional()
});

const tableStatsSchema = z.object({
  body: z.object({}).optional(),
  query: z.object({
    period: periodEnum.default('month'),
    limit: z.coerce.number().int().min(1).max(50).default(10)
  }),
  params: z.object({}).optional()
});

const cancellationSchema = z.object({
  body: z.object({}).optional(),
  query: z.object({
    period: periodEnum.default('month')
  }),
  params: z.object({}).optional()
});

const prepTimeSchema = z.object({
  body: z.object({}).optional(),
  query: z.object({
    period: periodEnum.default('month')
  }),
  params: z.object({}).optional()
});

const busiestDaysSchema = z.object({
  body: z.object({}).optional(),
  query: z.object({
    period: periodEnum.default('month')
  }),
  params: z.object({}).optional()
});

const categoryRevenueSchema = z.object({
  body: z.object({}).optional(),
  query: z.object({
    period: periodEnum.default('month')
  }),
  params: z.object({}).optional()
});

module.exports = {
  summarySchema,
  topItemsSchema,
  hourlySchema,
  voiceStatsSchema,
  tableStatsSchema,
  cancellationSchema,
  prepTimeSchema,
  busiestDaysSchema,
  categoryRevenueSchema
};
