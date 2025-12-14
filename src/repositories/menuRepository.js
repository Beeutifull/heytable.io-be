const prisma = require('../config/database');

const menuRepository = {
  async findAllByRestaurant(restaurantId, includeCategory = false) {
    return prisma.menuItem.findMany({
      where: { restaurantId },
      include: includeCategory ? { category: true } : undefined,
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }]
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
  },

  async createMany(items) {
    return prisma.menuItem.createMany({
      data: items,
      skipDuplicates: true
    });
  },

  async getMaxSortOrder(restaurantId) {
    const result = await prisma.menuItem.aggregate({
      where: { restaurantId },
      _max: { sortOrder: true }
    });
    return result._max.sortOrder || 0;
  }
};

module.exports = menuRepository;
