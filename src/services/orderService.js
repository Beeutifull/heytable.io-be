const { AppError, ErrorCodes } = require('../utils/AppError');
const orderRepository = require('../repositories/orderRepository');

const validTransitions = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['preparing', 'cancelled'],
  preparing: ['completed', 'cancelled'],
  completed: [],
  cancelled: []
};

const orderService = {
  async getAll(restaurantId, query) {
    const { orders, total } = await orderRepository.findAllByRestaurant(restaurantId, query);

    return {
      orders,
      meta: {
        total,
        page: Math.floor(query.offset / query.limit) + 1,
        limit: query.limit
      }
    };
  },

  async updateStatus(restaurantId, orderId, newStatus) {
    // Proveri da li narudžbina pripada restoranu
    const order = await orderRepository.findByIdAndRestaurant(orderId, restaurantId);

    if (!order) {
      throw AppError.notFound('Order not found', ErrorCodes.ORDER_NOT_FOUND);
    }

    // Proveri validnost tranzicije statusa
    const allowedTransitions = validTransitions[order.status] || [];

    if (!allowedTransitions.includes(newStatus)) {
      throw AppError.badRequest(
        `Cannot change status from '${order.status}' to '${newStatus}'`
      );
    }

    return orderRepository.updateStatus(orderId, newStatus);
  },

  async createOrder(restaurantId, tableId, { items, transcript, total }) {
    // Proveri total na backendu
    const calculatedTotal = items.reduce((sum, item) => {
      return sum + (item.price * item.quantity);
    }, 0);

    if (calculatedTotal !== total) {
      throw AppError.badRequest('Invalid total amount');
    }

    return orderRepository.create({
      restaurantId,
      tableId,
      items,
      transcript,
      total: calculatedTotal
    });
  }
};

module.exports = orderService;
