const { AppError, ErrorCodes } = require('../utils/AppError');
const menuRepository = require('../repositories/menuRepository');
const categoryRepository = require('../repositories/categoryRepository');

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
  },

  async bulkImport(restaurantId, items) {
    // Izvuci jedinstvene kategorije iz stavki
    const categoryNames = [
      ...new Set(items.filter((i) => i.categoryName).map((i) => i.categoryName))
    ];

    // Mapiraj ime kategorije u ID
    const categoryMap = new Map();
    let categoriesCreated = 0;

    if (categoryNames.length > 0) {
      // Dohvati postojeće kategorije
      const existingCategories = await categoryRepository.findAllByRestaurant(restaurantId);
      existingCategories.forEach((cat) => {
        categoryMap.set(cat.name, cat.id);
      });

      // Kreiraj kategorije koje ne postoje
      const newCategoryNames = categoryNames.filter((name) => !categoryMap.has(name));
      if (newCategoryNames.length > 0) {
        await categoryRepository.createMany(
          restaurantId,
          newCategoryNames.map((name) => ({ name }))
        );
        categoriesCreated = newCategoryNames.length;
        // Dohvati ponovo da bismo dobili ID-eve novih kategorija
        const allCategories = await categoryRepository.findAllByRestaurant(restaurantId);
        allCategories.forEach((cat) => {
          categoryMap.set(cat.name, cat.id);
        });
      }
    }

    // Pripremi stavke za kreiranje
    const maxSortOrder = await menuRepository.getMaxSortOrder(restaurantId);
    const menuItems = items.map((item, index) => ({
      restaurantId,
      name: item.name,
      price: item.price,
      categoryId: item.categoryName ? categoryMap.get(item.categoryName) : null,
      aliases: item.aliases || [],
      modifiers: item.modifiers || [],
      isAvailable: item.isAvailable !== false,
      sortOrder: maxSortOrder + index + 1
    }));

    // Kreiraj sve stavke
    const result = await menuRepository.createMany(menuItems);

    return {
      imported: result.count,
      categoriesCreated
    };
  }
};

module.exports = menuService;
