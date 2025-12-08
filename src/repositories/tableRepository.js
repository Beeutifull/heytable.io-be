const prisma = require('../config/database');

const tableRepository = {
  async findAllByRestaurant(restaurantId) {
    return prisma.table.findMany({
      where: { restaurantId },
      orderBy: { tableNumber: 'asc' }
    });
  },

  async findById(id) {
    return prisma.table.findUnique({
      where: { id }
    });
  },

  async findByIdAndRestaurant(id, restaurantId) {
    return prisma.table.findFirst({
      where: { id, restaurantId }
    });
  },

  async findByToken(token) {
    return prisma.table.findUnique({
      where: { token },
      include: {
        restaurant: {
          select: {
            id: true,
            name: true,
            slug: true,
            isActive: true
          }
        }
      }
    });
  },

  async create(data) {
    return prisma.table.create({
      data
    });
  },

  async update(id, data) {
    return prisma.table.update({
      where: { id },
      data
    });
  },

  async delete(id) {
    return prisma.table.delete({
      where: { id }
    });
  },

  async existsByTableNumber(restaurantId, tableNumber, excludeId = null) {
    const where = {
      restaurantId,
      tableNumber
    };

    if (excludeId) {
      where.id = { not: excludeId };
    }

    const count = await prisma.table.count({ where });
    return count > 0;
  },

  async createMany(tables) {
    return prisma.table.createMany({
      data: tables,
      skipDuplicates: true
    });
  },

  async getExistingTableNumbers(restaurantId) {
    const tables = await prisma.table.findMany({
      where: { restaurantId },
      select: { tableNumber: true }
    });
    return new Set(tables.map((t) => t.tableNumber));
  }
};

module.exports = tableRepository;
