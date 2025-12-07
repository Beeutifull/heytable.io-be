const prisma = require('../config/database');

const waiterCallRepository = {
  async findAllByRestaurant(restaurantId, { status } = {}) {
    const where = { restaurantId };

    if (status) {
      where.status = status;
    }

    return prisma.waiterCall.findMany({
      where,
      include: {
        table: {
          select: {
            id: true,
            tableNumber: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
  },

  async findByIdAndRestaurant(id, restaurantId) {
    return prisma.waiterCall.findFirst({
      where: { id, restaurantId },
      include: {
        table: {
          select: {
            id: true,
            tableNumber: true
          }
        }
      }
    });
  },

  async create(data) {
    return prisma.waiterCall.create({
      data,
      include: {
        table: {
          select: {
            id: true,
            tableNumber: true
          }
        }
      }
    });
  },

  async acknowledge(id) {
    return prisma.waiterCall.update({
      where: { id },
      data: {
        status: 'acknowledged',
        acknowledgedAt: new Date()
      },
      include: {
        table: {
          select: {
            id: true,
            tableNumber: true
          }
        }
      }
    });
  }
};

module.exports = waiterCallRepository;
