const { AppError, ErrorCodes } = require('../utils/AppError');
const waiterCallRepository = require('../repositories/waiterCallRepository');

const waiterCallService = {
  async getAll(restaurantId, { status } = {}) {
    return waiterCallRepository.findAllByRestaurant(restaurantId, { status });
  },

  async create(restaurantId, tableId, message = null) {
    return waiterCallRepository.create({
      restaurantId,
      tableId,
      message
    });
  },

  async acknowledge(restaurantId, callId) {
    const call = await waiterCallRepository.findByIdAndRestaurant(callId, restaurantId);

    if (!call) {
      throw AppError.notFound('Waiter call not found');
    }

    if (call.status === 'acknowledged') {
      throw AppError.badRequest('Call already acknowledged');
    }

    return waiterCallRepository.acknowledge(callId);
  }
};

module.exports = waiterCallService;
