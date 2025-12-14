const analyticsRepository = require('../repositories/analyticsRepository');

/**
 * Calculate period dates based on period type
 */
function getPeriodDates(period, startDate, endDate) {
  const now = new Date();

  switch (period) {
    case 'today': {
      const start = new Date(now);
      start.setHours(0, 0, 0, 0);

      const end = new Date(now);
      end.setHours(23, 59, 59, 999);

      const previousStart = new Date(start);
      previousStart.setDate(previousStart.getDate() - 1);

      const previousEnd = new Date(end);
      previousEnd.setDate(previousEnd.getDate() - 1);

      return { start, end, previousStart, previousEnd };
    }

    case 'week': {
      const start = new Date(now);
      start.setDate(start.getDate() - start.getDay()); // Start of week (Sunday)
      start.setHours(0, 0, 0, 0);

      const end = new Date(now);
      end.setHours(23, 59, 59, 999);

      const previousStart = new Date(start);
      previousStart.setDate(previousStart.getDate() - 7);

      const previousEnd = new Date(start);
      previousEnd.setMilliseconds(-1);

      return { start, end, previousStart, previousEnd };
    }

    case 'month': {
      const start = new Date(now.getFullYear(), now.getMonth(), 1);
      start.setHours(0, 0, 0, 0);

      const end = new Date(now);
      end.setHours(23, 59, 59, 999);

      const previousStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      previousStart.setHours(0, 0, 0, 0);

      const previousEnd = new Date(start);
      previousEnd.setMilliseconds(-1);

      return { start, end, previousStart, previousEnd };
    }

    case 'custom': {
      const start = new Date(startDate);
      const end = new Date(endDate);

      const duration = end.getTime() - start.getTime();
      const previousEnd = new Date(start.getTime() - 1);
      const previousStart = new Date(previousEnd.getTime() - duration);

      return { start, end, previousStart, previousEnd };
    }

    default:
      throw new Error(`Invalid period: ${period}`);
  }
}

/**
 * Calculate percent change between current and previous values
 */
function calcPercentChange(current, previous) {
  if (previous === 0) {
    return current > 0 ? 100 : 0;
  }
  return Math.round(((current - previous) / previous) * 100 * 10) / 10;
}

/**
 * Aggregate items from orders JSON
 */
function aggregateItems(orders) {
  const itemCounts = {};

  for (const order of orders) {
    if (!Array.isArray(order.items)) {
      continue;
    }

    for (const item of order.items) {
      const name = item.name || 'Unknown';
      if (!itemCounts[name]) {
        itemCounts[name] = { quantity: 0, revenue: 0 };
      }
      itemCounts[name].quantity += item.quantity || 1;
      itemCounts[name].revenue += (item.price || 0) * (item.quantity || 1);
    }
  }

  return Object.entries(itemCounts)
    .map(([name, data]) => ({
      name,
      quantity: data.quantity,
      revenue: data.revenue
    }))
    .sort((a, b) => b.quantity - a.quantity);
}

const analyticsService = {
  /**
   * Get summary statistics with comparison to previous period
   */
  async getSummary(restaurantId, { period, startDate, endDate }) {
    const dates = getPeriodDates(period, startDate, endDate);

    const [current, previous] = await Promise.all([
      analyticsRepository.getSummary(restaurantId, dates.start, dates.end),
      analyticsRepository.getSummary(restaurantId, dates.previousStart, dates.previousEnd)
    ]);

    return {
      revenue: {
        total: current.revenue,
        previousTotal: previous.revenue,
        changePercent: calcPercentChange(current.revenue, previous.revenue)
      },
      orders: {
        count: current.count,
        previousCount: previous.count,
        changePercent: calcPercentChange(current.count, previous.count)
      },
      averageOrder: {
        value: current.average,
        previousValue: previous.average,
        changePercent: calcPercentChange(current.average, previous.average)
      },
      period: {
        start: dates.start.toISOString(),
        end: dates.end.toISOString()
      }
    };
  },

  /**
   * Get top selling items
   */
  async getTopItems(restaurantId, { period, limit }) {
    const dates = getPeriodDates(period);

    const orders = await analyticsRepository.getCompletedOrders(
      restaurantId,
      dates.start,
      dates.end
    );

    const allItems = aggregateItems(orders);
    const topItems = allItems.slice(0, limit);

    const totalQuantity = allItems.reduce((sum, item) => sum + item.quantity, 0);
    const totalRevenue = allItems.reduce((sum, item) => sum + item.revenue, 0);

    return {
      items: topItems.map((item) => ({
        ...item,
        percent: totalQuantity > 0 ? Math.round((item.quantity / totalQuantity) * 100 * 10) / 10 : 0
      })),
      totalQuantity,
      totalRevenue
    };
  },

  /**
   * Get hourly distribution of orders
   */
  async getHourlyDistribution(restaurantId, { period }) {
    const dates = getPeriodDates(period);

    const hourlyData = await analyticsRepository.getHourlyDistribution(
      restaurantId,
      dates.start,
      dates.end
    );

    // Fill in missing hours with zeros (08-23)
    const hours = [];
    for (let h = 8; h <= 23; h++) {
      const found = hourlyData.find((d) => d.hour === h);
      hours.push({
        hour: h,
        count: found ? found.count : 0,
        revenue: found ? found.revenue : 0
      });
    }

    // Find peak hour
    let peakHour = 12;
    let peakCount = 0;
    for (const h of hours) {
      if (h.count > peakCount) {
        peakCount = h.count;
        peakHour = h.hour;
      }
    }

    return {
      hours,
      peakHour,
      peakCount
    };
  },

  /**
   * Get voice vs text order statistics
   */
  async getVoiceStats(restaurantId, { period }) {
    const dates = getPeriodDates(period);

    const stats = await analyticsRepository.getVoiceStats(restaurantId, dates.start, dates.end);

    const total = stats.total || 1; // Prevent division by zero

    return {
      voice: {
        count: stats.voice,
        percent: Math.round((stats.voice / total) * 100 * 10) / 10
      },
      text: {
        count: stats.text,
        percent: Math.round((stats.text / total) * 100 * 10) / 10
      },
      total: stats.total
    };
  },

  /**
   * Get statistics per table
   */
  async getTableStats(restaurantId, { period, limit }) {
    const dates = getPeriodDates(period);

    const tableStats = await analyticsRepository.getTableStats(
      restaurantId,
      dates.start,
      dates.end
    );

    // Sort by orders descending and limit
    const sorted = tableStats.sort((a, b) => b.orders - a.orders).slice(0, limit);

    return {
      tables: sorted
    };
  }
};

module.exports = analyticsService;
