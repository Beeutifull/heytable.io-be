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
  },

  /**
   * Get cancellation rate statistics
   */
  async getCancellationStats(restaurantId, { period }) {
    const dates = getPeriodDates(period);

    const [current, previous] = await Promise.all([
      analyticsRepository.getCancellationStats(restaurantId, dates.start, dates.end),
      analyticsRepository.getCancellationStats(restaurantId, dates.previousStart, dates.previousEnd)
    ]);

    const currentRate = current.total > 0 ? (current.cancelled / current.total) * 100 : 0;
    const previousRate = previous.total > 0 ? (previous.cancelled / previous.total) * 100 : 0;

    return {
      cancelled: current.cancelled,
      total: current.total,
      rate: Math.round(currentRate * 10) / 10,
      previousRate: Math.round(previousRate * 10) / 10,
      changePercent: calcPercentChange(currentRate, previousRate)
    };
  },

  /**
   * Get average preparation time (confirmedAt to completedAt)
   */
  async getAvgPrepTime(restaurantId, { period }) {
    const dates = getPeriodDates(period);

    const [currentOrders, previousOrders] = await Promise.all([
      analyticsRepository.getAvgPrepTime(restaurantId, dates.start, dates.end),
      analyticsRepository.getAvgPrepTime(restaurantId, dates.previousStart, dates.previousEnd)
    ]);

    const calcAvgTime = (orders) => {
      if (orders.length === 0) {
        return 0;
      }
      const totalMinutes = orders.reduce((sum, order) => {
        const diff = new Date(order.completedAt) - new Date(order.confirmedAt);
        return sum + diff / 60000; // Convert to minutes
      }, 0);
      return Math.round(totalMinutes / orders.length);
    };

    const currentAvg = calcAvgTime(currentOrders);
    const previousAvg = calcAvgTime(previousOrders);

    return {
      avgMinutes: currentAvg,
      previousAvgMinutes: previousAvg,
      changePercent: calcPercentChange(currentAvg, previousAvg),
      ordersCount: currentOrders.length
    };
  },

  /**
   * Get busiest days of the week
   */
  async getBusiestDays(restaurantId, { period }) {
    const dates = getPeriodDates(period);

    const dailyData = await analyticsRepository.getDailyDistribution(
      restaurantId,
      dates.start,
      dates.end
    );

    const dayNames = ['Nedelja', 'Ponedeljak', 'Utorak', 'Sreda', 'Četvrtak', 'Petak', 'Subota'];

    // Fill in missing days with zeros
    const days = [];
    for (let d = 0; d <= 6; d++) {
      const found = dailyData.find((item) => item.day_of_week === d);
      days.push({
        dayOfWeek: d,
        dayName: dayNames[d],
        count: found ? found.count : 0,
        revenue: found ? found.revenue : 0
      });
    }

    // Find busiest day
    let busiestDay = days[0];
    for (const day of days) {
      if (day.count > busiestDay.count) {
        busiestDay = day;
      }
    }

    return {
      days,
      busiestDay: busiestDay.dayName,
      busiestDayCount: busiestDay.count
    };
  },

  /**
   * Get revenue by category
   */
  async getCategoryRevenue(restaurantId, { period }) {
    const dates = getPeriodDates(period);

    const orders = await analyticsRepository.getOrdersWithItems(
      restaurantId,
      dates.start,
      dates.end
    );

    // Get all categories for this restaurant
    const prisma = require('../config/database');
    const categories = await prisma.category.findMany({
      where: { restaurantId },
      select: { id: true, name: true }
    });

    const categoryMap = new Map(categories.map((c) => [c.id, c.name]));

    // Aggregate revenue by category
    const categoryRevenue = {};
    let totalRevenue = 0;

    for (const order of orders) {
      if (!Array.isArray(order.items)) {
        continue;
      }

      for (const item of order.items) {
        const categoryId = item.categoryId || 'uncategorized';
        const categoryName = categoryMap.get(categoryId) || 'Bez kategorije';
        const itemRevenue = (item.price || 0) * (item.quantity || 1);

        if (!categoryRevenue[categoryId]) {
          categoryRevenue[categoryId] = {
            categoryId,
            categoryName,
            revenue: 0,
            itemCount: 0
          };
        }

        categoryRevenue[categoryId].revenue += itemRevenue;
        categoryRevenue[categoryId].itemCount += item.quantity || 1;
        totalRevenue += itemRevenue;
      }
    }

    // Convert to array and calculate percentages
    const result = Object.values(categoryRevenue)
      .map((cat) => ({
        ...cat,
        percent: totalRevenue > 0 ? Math.round((cat.revenue / totalRevenue) * 100 * 10) / 10 : 0
      }))
      .sort((a, b) => b.revenue - a.revenue);

    return {
      categories: result,
      totalRevenue
    };
  }
};

module.exports = analyticsService;
