const prisma = require('../config/database');

const pendingRegistrationRepository = {
  async findByToken(token) {
    return prisma.pendingRegistration.findUnique({
      where: { token }
    });
  },

  async findByEmail(email) {
    return prisma.pendingRegistration.findUnique({
      where: { email }
    });
  },

  async create(data) {
    return prisma.pendingRegistration.create({
      data
    });
  },

  async deleteByToken(token) {
    return prisma.pendingRegistration.delete({
      where: { token }
    });
  },

  async deleteByEmail(email) {
    return prisma.pendingRegistration
      .delete({
        where: { email }
      })
      .catch(() => null); // Ignore if not found
  },

  async deleteExpired() {
    return prisma.pendingRegistration.deleteMany({
      where: {
        expiresAt: {
          lt: new Date()
        }
      }
    });
  },

  async upsertByEmail(email, data) {
    return prisma.pendingRegistration.upsert({
      where: { email },
      update: {
        name: data.name,
        token: data.token,
        expiresAt: data.expiresAt
      },
      create: {
        email,
        name: data.name,
        token: data.token,
        expiresAt: data.expiresAt
      }
    });
  }
};

module.exports = pendingRegistrationRepository;
