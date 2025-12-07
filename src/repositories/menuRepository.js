const prisma = require('../config/database');

const menuRepository = {
  async findAllByRestaurant(restaurantId) {
    return prisma.menuItem.findMany({
      where: { restaurantId },
      orderBy: [
        { sortOrder: 'asc' },
        { name: 'asc' }
      ]
    });
  },

  async findById(id) {
    return prisma.menuItem.findUnique({
      where: { id }
    });
  },

  async findByIdAndRestaurant(id, restaurantId) {
    return prisma.menuItem.findFirst({
      where: { id, restaurantId }
    });
  },

  async create(data) {
    return prisma.menuItem.create({
      data
    });
  },

  async update(id, data) {
    return prisma.menuItem.update({
      where: { id },
      data
    });
  },

  async delete(id) {
    return prisma.menuItem.delete({
      where: { id }
    });
  },

  async toggleAvailability(id, isAvailable) {
    return prisma.menuItem.update({
      where: { id },
      data: { isAvailable }
    });
  }
};

module.exports = menuRepository;
