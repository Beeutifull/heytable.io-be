const prisma = require('../config/database');

const analyticsRepository = {
  /**
   * Get summary stats (revenue, count, average)
   */
  async getSummary(restaurantId, startDate, endDate) {
    const result = await prisma.order.aggregate({
      where: {
        restaurantId,
        status: 'completed',
        createdAt: {
          gte: startDate,
          lte: endDate
        }
      },
      _sum: { total: true },
      _count: { id: true },
      _avg: { total: true }
    });

    return {
      revenue: result._sum.total || 0,
      count: result._count.id || 0,
      average: Math.round(result._avg.total || 0)
    };
  },

  /**
   * Get all completed orders for a period (for item aggregation)
   */
  async getCompletedOrders(restaurantId, startDate, endDate) {
    return prisma.order.findMany({
      where: {
        restaurantId,
        status: 'completed',
        createdAt: {
          gte: startDate,
          lte: endDate
        }
      },
      select: {
        items: true,
        total: true
      }
    });
  },

  /**
   * Get hourly distribution using raw SQL
   */
  async getHourlyDistribution(restaurantId, startDate, endDate) {
    const result = await prisma.$queryRaw`
      SELECT
        EXTRACT(HOUR FROM created_at)::integer as hour,
        COUNT(*)::integer as count,
        COALESCE(SUM(total), 0)::integer as revenue
      FROM orders
      WHERE restaurant_id = ${restaurantId}
        AND status = 'completed'
        AND created_at >= ${startDate}
        AND created_at <= ${endDate}
      GROUP BY EXTRACT(HOUR FROM created_at)
      ORDER BY hour
    `;

    return result;
  },

  /**
   * Get voice vs text stats
   */
  async getVoiceStats(restaurantId, startDate, endDate) {
    const baseWhere = {
      restaurantId,
      status: 'completed',
      createdAt: {
        gte: startDate,
        lte: endDate
      }
    };

    const [voice, text] = await Promise.all([
      prisma.order.count({
        where: {
          ...baseWhere,
          transcript: { not: null }
        }
      }),
      prisma.order.count({
        where: {
          ...baseWhere,
          OR: [{ transcript: null }, { transcript: '' }]
        }
      })
    ]);

    return { voice, text, total: voice + text };
  },

  /**
   * Get stats per table
   */
  async getTableStats(restaurantId, startDate, endDate) {
    const result = await prisma.order.groupBy({
      by: ['tableId'],
      where: {
        restaurantId,
        status: 'completed',
        tableId: { not: null },
        createdAt: {
          gte: startDate,
          lte: endDate
        }
      },
      _count: { id: true },
      _sum: { total: true }
    });

    // Get table numbers for the tableIds
    const tableIds = result.map((r) => r.tableId).filter(Boolean);

    if (tableIds.length === 0) {
      return [];
    }

    const tables = await prisma.table.findMany({
      where: { id: { in: tableIds } },
      select: { id: true, tableNumber: true }
    });

    const tableMap = new Map(tables.map((t) => [t.id, t.tableNumber]));

    return result.map((r) => ({
      tableId: r.tableId,
      tableNumber: tableMap.get(r.tableId) || 'Unknown',
      orders: r._count.id,
      revenue: r._sum.total || 0
    }));
  },

  /**
   * Get cancellation stats
   */
  async getCancellationStats(restaurantId, startDate, endDate) {
    const baseWhere = {
      restaurantId,
      createdAt: {
        gte: startDate,
        lte: endDate
      }
    };

    const [total, cancelled] = await Promise.all([
      prisma.order.count({ where: baseWhere }),
      prisma.order.count({ where: { ...baseWhere, status: 'cancelled' } })
    ]);

    return { total, cancelled };
  },

  /**
   * Get average preparation time (confirmedAt to completedAt)
   */
  async getAvgPrepTime(restaurantId, startDate, endDate) {
    const orders = await prisma.order.findMany({
      where: {
        restaurantId,
        status: 'completed',
        confirmedAt: { not: null },
        completedAt: { not: null },
        createdAt: {
          gte: startDate,
          lte: endDate
        }
      },
      select: {
        confirmedAt: true,
        completedAt: true
      }
    });

    return orders;
  },

  /**
   * Get daily distribution (by day of week)
   */
  async getDailyDistribution(restaurantId, startDate, endDate) {
    const result = await prisma.$queryRaw`
      SELECT
        EXTRACT(DOW FROM created_at)::integer as day_of_week,
        COUNT(*)::integer as count,
        COALESCE(SUM(total), 0)::integer as revenue
      FROM orders
      WHERE restaurant_id = ${restaurantId}
        AND status = 'completed'
        AND created_at >= ${startDate}
        AND created_at <= ${endDate}
      GROUP BY EXTRACT(DOW FROM created_at)
      ORDER BY day_of_week
    `;

    return result;
  },

  /**
   * Get all completed orders with items for category analysis
   */
  async getOrdersWithItems(restaurantId, startDate, endDate) {
    return prisma.order.findMany({
      where: {
        restaurantId,
        status: 'completed',
        createdAt: {
          gte: startDate,
          lte: endDate
        }
      },
      select: {
        items: true
      }
    });
  }
};

module.exports = analyticsRepository;
