const categoryRepository = require('../repositories/categoryRepository');
const { AppError, ErrorCodes } = require('../utils/AppError');

const categoryService = {
  async getAllCategories(restaurantId) {
    const categories = await categoryRepository.findAllByRestaurant(restaurantId);
    return categories.map((cat) => ({
      id: cat.id,
      name: cat.name,
      sortOrder: cat.sortOrder,
      itemCount: cat._count.menuItems,
      createdAt: cat.createdAt
    }));
  },

  async getCategoryById(restaurantId, categoryId) {
    const category = await categoryRepository.findById(categoryId);

    if (!category) {
      throw AppError.notFound('Category not found', ErrorCodes.NOT_FOUND);
    }

    if (category.restaurantId !== restaurantId) {
      throw AppError.forbidden('Access denied', ErrorCodes.FORBIDDEN);
    }

    return {
      id: category.id,
      name: category.name,
      sortOrder: category.sortOrder,
      itemCount: category._count.menuItems,
      createdAt: category.createdAt
    };
  },

  async createCategory(restaurantId, data) {
    // Check if category with same name exists
    const existing = await categoryRepository.findByName(restaurantId, data.name);
    if (existing) {
      throw AppError.conflict('Category with this name already exists', ErrorCodes.ALREADY_EXISTS);
    }

    // Get next sort order
    const maxOrder = await categoryRepository.getMaxSortOrder(restaurantId);

    const category = await categoryRepository.create({
      restaurantId,
      name: data.name,
      sortOrder: maxOrder + 1
    });

    return {
      id: category.id,
      name: category.name,
      sortOrder: category.sortOrder,
      itemCount: 0,
      createdAt: category.createdAt
    };
  },

  async updateCategory(restaurantId, categoryId, data) {
    const category = await categoryRepository.findById(categoryId);

    if (!category) {
      throw AppError.notFound('Category not found', ErrorCodes.NOT_FOUND);
    }

    if (category.restaurantId !== restaurantId) {
      throw AppError.forbidden('Access denied', ErrorCodes.FORBIDDEN);
    }

    // Check if new name conflicts with existing
    if (data.name && data.name !== category.name) {
      const existing = await categoryRepository.findByName(restaurantId, data.name);
      if (existing) {
        throw AppError.conflict(
          'Category with this name already exists',
          ErrorCodes.ALREADY_EXISTS
        );
      }
    }

    const updated = await categoryRepository.update(categoryId, {
      name: data.name
    });

    return {
      id: updated.id,
      name: updated.name,
      sortOrder: updated.sortOrder,
      itemCount: updated._count.menuItems,
      createdAt: updated.createdAt
    };
  },

  async deleteCategory(restaurantId, categoryId) {
    const category = await categoryRepository.findById(categoryId);

    if (!category) {
      throw AppError.notFound('Category not found', ErrorCodes.NOT_FOUND);
    }

    if (category.restaurantId !== restaurantId) {
      throw AppError.forbidden('Access denied', ErrorCodes.FORBIDDEN);
    }

    await categoryRepository.delete(categoryId);
    return { deleted: true };
  },

  async reorderCategories(restaurantId, orderedIds) {
    // Verify all categories belong to this restaurant
    const categories = await categoryRepository.findAllByRestaurant(restaurantId);
    const categoryIds = new Set(categories.map((c) => c.id));

    for (const id of orderedIds) {
      if (!categoryIds.has(id)) {
        throw AppError.badRequest('Invalid category ID in order list', ErrorCodes.INVALID_INPUT);
      }
    }

    await categoryRepository.updateSortOrders(restaurantId, orderedIds);
    return this.getAllCategories(restaurantId);
  }
};

module.exports = categoryService;
