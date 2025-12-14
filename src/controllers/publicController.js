const asyncHandler = require('../middleware/asyncHandler');
const tableRepository = require('../repositories/tableRepository');
const menuRepository = require('../repositories/menuRepository');
const orderService = require('../services/orderService');
const waiterCallService = require('../services/waiterCallService');
const whisperService = require('../services/whisperService');
const gptService = require('../services/gptService');
const { AppError, ErrorCodes } = require('../utils/AppError');
const { success, created } = require('../utils/response');

const publicController = {
  // GET /:token - Info o stolu + meni
  getTableInfo: asyncHandler(async (req, res) => {
    const { token } = req.params;

    const table = await tableRepository.findByToken(token);

    if (!table) {
      throw AppError.notFound('Table not found', ErrorCodes.TABLE_NOT_FOUND);
    }

    if (!table.isActive) {
      throw AppError.badRequest('Table is not active');
    }

    if (!table.restaurant.isActive) {
      throw AppError.badRequest('Restaurant is not active');
    }

    // Dohvati meni sa kategorijama
    const menuItems = await menuRepository.findAllByRestaurant(table.restaurantId, true);

    // Filtriraj samo dostupne stavke
    const availableItems = menuItems.filter((item) => item.isAvailable);

    // Grupiši stavke po kategorijama
    const categoriesMap = new Map();
    const uncategorizedItems = [];

    for (const item of availableItems) {
      const itemData = {
        id: item.id,
        name: item.name,
        price: item.price,
        imageUrl: item.imageUrl,
        aliases: item.aliases,
        modifiers: item.modifiers
      };

      if (item.category) {
        if (!categoriesMap.has(item.category.id)) {
          categoriesMap.set(item.category.id, {
            id: item.category.id,
            name: item.category.name,
            sortOrder: item.category.sortOrder,
            items: []
          });
        }
        categoriesMap.get(item.category.id).items.push(itemData);
      } else {
        uncategorizedItems.push(itemData);
      }
    }

    // Sortiraj kategorije po sortOrder
    const categories = Array.from(categoriesMap.values()).sort((a, b) => a.sortOrder - b.sortOrder);

    // Dodaj nekategorisane stavke na kraj ako postoje
    if (uncategorizedItems.length > 0) {
      categories.push({
        id: null,
        name: 'Ostalo',
        sortOrder: 999,
        items: uncategorizedItems
      });
    }

    return success(res, {
      table: {
        id: table.id,
        tableNumber: table.tableNumber
      },
      restaurant: {
        name: table.restaurant.name,
        slug: table.restaurant.slug
      },
      categories,
      // Flat lista za GPT parsiranje (backwards compatible)
      menu: availableItems.map((item) => ({
        id: item.id,
        name: item.name,
        price: item.price,
        imageUrl: item.imageUrl,
        aliases: item.aliases,
        modifiers: item.modifiers
      }))
    });
  }),

  // POST /:token/order - Pošalji narudžbinu
  createOrder: asyncHandler(async (req, res) => {
    const { token } = req.params;
    const { items, transcript } = req.body;

    const table = await tableRepository.findByToken(token);

    if (!table) {
      throw AppError.notFound('Table not found', ErrorCodes.TABLE_NOT_FOUND);
    }

    if (!table.isActive || !table.restaurant.isActive) {
      throw AppError.badRequest('Table or restaurant is not active');
    }

    // Validiraj stavke
    if (!items || !Array.isArray(items) || items.length === 0) {
      throw AppError.badRequest('No items provided');
    }

    // Dohvati meni za validaciju cena
    const menuItems = await menuRepository.findAllByRestaurant(table.restaurantId);
    const menuMap = new Map(menuItems.map((item) => [item.id, item]));

    // Validiraj svaku stavku i izračunaj ukupno
    let total = 0;
    const validatedItems = [];

    for (const item of items) {
      const menuItem = menuMap.get(item.id);

      if (!menuItem) {
        throw AppError.badRequest(`Invalid menu item: ${item.id}`);
      }

      if (!menuItem.isAvailable) {
        throw AppError.badRequest(`Item not available: ${menuItem.name}`);
      }

      const quantity = parseInt(item.quantity, 10);
      if (quantity < 1) {
        throw AppError.badRequest('Quantity must be at least 1');
      }

      validatedItems.push({
        id: menuItem.id,
        name: menuItem.name,
        quantity,
        price: menuItem.price,
        note: item.note || null
      });

      total += menuItem.price * quantity;
    }

    // Kreiraj narudžbinu
    const order = await orderService.createOrder(table.restaurantId, table.id, {
      items: validatedItems,
      transcript: transcript || null,
      total
    });

    // Emituj WebSocket event
    const io = req.app.get('io');
    io.to(`restaurant:${table.restaurantId}`).emit('order:new', order);

    return created(res, order);
  }),

  // POST /:token/call - Pozovi konobara
  callWaiter: asyncHandler(async (req, res) => {
    const { token } = req.params;
    const { message } = req.body;

    const table = await tableRepository.findByToken(token);

    if (!table) {
      throw AppError.notFound('Table not found', ErrorCodes.TABLE_NOT_FOUND);
    }

    if (!table.isActive || !table.restaurant.isActive) {
      throw AppError.badRequest('Table or restaurant is not active');
    }

    const call = await waiterCallService.create(table.restaurantId, table.id, message || null);

    // Emituj WebSocket event
    const io = req.app.get('io');
    io.to(`restaurant:${table.restaurantId}`).emit('waiter_call:new', call);

    return created(res, call);
  }),

  // POST /transcribe - Audio → tekst (Whisper)
  transcribe: asyncHandler(async (req, res) => {
    if (!req.file) {
      throw AppError.badRequest('No audio file provided');
    }

    const transcript = await whisperService.transcribe(req.file.path);

    return success(res, { transcript });
  }),

  // POST /:token/parse - Parsiraj transkript u stavke
  parseOrder: asyncHandler(async (req, res) => {
    const { token } = req.params;
    const { transcript } = req.body;

    if (!transcript) {
      throw AppError.badRequest('No transcript provided');
    }

    const table = await tableRepository.findByToken(token);

    if (!table) {
      throw AppError.notFound('Table not found', ErrorCodes.TABLE_NOT_FOUND);
    }

    // Dohvati meni
    const menuItems = await menuRepository.findAllByRestaurant(table.restaurantId);
    const availableItems = menuItems.filter((item) => item.isAvailable);

    // Parsiraj pomoću GPT-a
    const parsed = await gptService.parseOrder(transcript, availableItems);

    return success(res, parsed);
  })
};

module.exports = publicController;
