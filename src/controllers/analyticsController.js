const asyncHandler = require('../middleware/asyncHandler');
const analyticsService = require('../services/analyticsService');
const { success } = require('../utils/response');

const analyticsController = {
  /**
   * GET /api/analytics/summary
   * Get revenue, order count, and average order value with comparison
   */
  getSummary: asyncHandler(async (req, res) => {
    const data = await analyticsService.getSummary(req.user.restaurantId, req.query);
    return success(res, data);
  }),

  /**
   * GET /api/analytics/top-items
   * Get top selling items by quantity
   */
  getTopItems: asyncHandler(async (req, res) => {
    const data = await analyticsService.getTopItems(req.user.restaurantId, req.query);
    return success(res, data);
  }),

  /**
   * GET /api/analytics/hourly
   * Get order distribution by hour of day
   */
  getHourlyDistribution: asyncHandler(async (req, res) => {
    const data = await analyticsService.getHourlyDistribution(req.user.restaurantId, req.query);
    return success(res, data);
  }),

  /**
   * GET /api/analytics/voice-stats
   * Get voice vs text order statistics
   */
  getVoiceStats: asyncHandler(async (req, res) => {
    const data = await analyticsService.getVoiceStats(req.user.restaurantId, req.query);
    return success(res, data);
  }),

  /**
   * GET /api/analytics/tables
   * Get order statistics per table
   */
  getTableStats: asyncHandler(async (req, res) => {
    const data = await analyticsService.getTableStats(req.user.restaurantId, req.query);
    return success(res, data);
  })
};

module.exports = analyticsController;
