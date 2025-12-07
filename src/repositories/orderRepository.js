const prisma = require('../config/database');

const orderRepository = {
  async findAllByRestaurant(restaurantId, { status, limit, offset } = {}) {
    const where = { restaurantId };

    if (status) {
      where.status = status;
    }

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: {
          table: {
            select: {
              id: true,
              tableNumber: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset
      }),
      prisma.order.count({ where })
    ]);

    return { orders, total };
  },

  async findById(id) {
    return prisma.order.findUnique({
      where: { id },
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

  async findByIdAndRestaurant(id, restaurantId) {
    return prisma.order.findFirst({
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
    return prisma.order.create({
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

  async updateStatus(id, status) {
    const updateData = { status };

    if (status === 'confirmed') {
      updateData.confirmedAt = new Date();
    } else if (status === 'completed') {
      updateData.completedAt = new Date();
    }

    return prisma.order.update({
      where: { id },
      data: updateData,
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

module.exports = orderRepository;
