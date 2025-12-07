const { AppError, ErrorCodes } = require('../utils/AppError');
const menuRepository = require('../repositories/menuRepository');

const menuService = {
  async getAll(restaurantId) {
    return menuRepository.findAllByRestaurant(restaurantId);
  },

  async create(restaurantId, data) {
    return menuRepository.create({
      ...data,
      restaurantId
    });
  },

  async update(restaurantId, itemId, data) {
    // Proveri da li stavka pripada restoranu
    const item = await menuRepository.findByIdAndRestaurant(itemId, restaurantId);

    if (!item) {
      throw AppError.notFound('Menu item not found', ErrorCodes.MENU_ITEM_NOT_FOUND);
    }

    return menuRepository.update(itemId, data);
  },

  async delete(restaurantId, itemId) {
    // Proveri da li stavka pripada restoranu
    const item = await menuRepository.findByIdAndRestaurant(itemId, restaurantId);

    if (!item) {
      throw AppError.notFound('Menu item not found', ErrorCodes.MENU_ITEM_NOT_FOUND);
    }

    return menuRepository.delete(itemId);
  },

  async toggleAvailability(restaurantId, itemId) {
    // Proveri da li stavka pripada restoranu
    const item = await menuRepository.findByIdAndRestaurant(itemId, restaurantId);

    if (!item) {
      throw AppError.notFound('Menu item not found', ErrorCodes.MENU_ITEM_NOT_FOUND);
    }

    return menuRepository.toggleAvailability(itemId, !item.isAvailable);
  }
};

module.exports = menuService;
