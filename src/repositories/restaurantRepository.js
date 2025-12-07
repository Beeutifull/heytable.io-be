const prisma = require('../config/database');

const restaurantRepository = {
  async findById(id) {
    return prisma.restaurant.findUnique({
      where: { id }
    });
  },

  async findByEmail(email) {
    return prisma.restaurant.findUnique({
      where: { email }
    });
  },

  async findBySlug(slug) {
    return prisma.restaurant.findUnique({
      where: { slug }
    });
  },

  async create(data) {
    return prisma.restaurant.create({
      data
    });
  },

  async update(id, data) {
    return prisma.restaurant.update({
      where: { id },
      data
    });
  },

  async existsByEmail(email) {
    const count = await prisma.restaurant.count({
      where: { email }
    });
    return count > 0;
  },

  async existsBySlug(slug) {
    const count = await prisma.restaurant.count({
      where: { slug }
    });
    return count > 0;
  }
};

module.exports = restaurantRepository;
