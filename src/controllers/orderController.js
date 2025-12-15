const asyncHandler = require('../middleware/asyncHandler');
const orderService = require('../services/orderService');
const waiterCallService = require('../services/waiterCallService');
const { success, paginated } = require('../utils/response');

const orderController = {
  getAll: asyncHandler(async (req, res) => {
    const result = await orderService.getAll(req.user.restaurantId, req.query);
    return paginated(res, result.orders, result.meta);
  }),

  updateStatus: asyncHandler(async (req, res) => {
    const order = await orderService.updateStatus(
      req.user.restaurantId,
      req.params.id,
      req.body.status
    );

    // Emituj WebSocket event
    const io = req.app.get('io');
    // Za dashboard (konobare)
    io.to(`restaurant:${req.user.restaurantId}`).emit('order:updated', order);
    // Za gosta koji prati svoju narudžbinu
    io.to(`order:${order.id}`).emit('order:updated', order);

    return success(res, order);
  }),

  // Waiter calls
  getWaiterCalls: asyncHandler(async (req, res) => {
    const calls = await waiterCallService.getAll(req.user.restaurantId, req.query);
    return success(res, calls);
  }),

  acknowledgeCall: asyncHandler(async (req, res) => {
    const call = await waiterCallService.acknowledge(req.user.restaurantId, req.params.id);

    // Emituj WebSocket event
    const io = req.app.get('io');
    io.to(`restaurant:${req.user.restaurantId}`).emit('waiter_call:ack', call);

    return success(res, call);
  })
};

module.exports = orderController;
