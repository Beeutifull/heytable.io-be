const prisma = require('../config/database');

const categoryRepository = {
  async findAllByRestaurant(restaurantId) {
    return prisma.category.findMany({
      where: { restaurantId },
      orderBy: { sortOrder: 'asc' },
      include: {
        _count: {
          select: { menuItems: true }
        }
      }
    });
  },

  async findById(id) {
    return prisma.category.findUnique({
      where: { id },
      include: {
        _count: {
          select: { menuItems: true }
        }
      }
    });
  },

  async findByName(restaurantId, name) {
    return prisma.category.findUnique({
      where: {
        restaurantId_name: { restaurantId, name }
      }
    });
  },

  async create(data) {
    return prisma.category.create({
      data,
      include: {
        _count: {
          select: { menuItems: true }
        }
      }
    });
  },

  async update(id, data) {
    return prisma.category.update({
      where: { id },
      data,
      include: {
        _count: {
          select: { menuItems: true }
        }
      }
    });
  },

  async delete(id) {
    return prisma.category.delete({
      where: { id }
    });
  },

  async getMaxSortOrder(restaurantId) {
    const result = await prisma.category.aggregate({
      where: { restaurantId },
      _max: { sortOrder: true }
    });
    return result._max.sortOrder || 0;
  },

  async updateSortOrders(restaurantId, orderedIds) {
    const updates = orderedIds.map((id, index) =>
      prisma.category.update({
        where: { id },
        data: { sortOrder: index }
      })
    );
    return prisma.$transaction(updates);
  },

  async createMany(restaurantId, categories) {
    const maxOrder = await this.getMaxSortOrder(restaurantId);
    const data = categories.map((cat, index) => ({
      restaurantId,
      name: cat.name,
      sortOrder: maxOrder + index + 1
    }));

    return prisma.category.createMany({
      data,
      skipDuplicates: true
    });
  }
};

module.exports = categoryRepository;
