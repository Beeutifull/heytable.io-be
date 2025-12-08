const { AppError, ErrorCodes } = require('../utils/AppError');
const { generateTableToken } = require('../utils/tokenGenerator');
const { generateQRCode } = require('../utils/qrGenerator');
const { generateQRCodesPDF } = require('../utils/pdfGenerator');
const tableRepository = require('../repositories/tableRepository');
const restaurantRepository = require('../repositories/restaurantRepository');

const tableService = {
  async getAll(restaurantId) {
    return tableRepository.findAllByRestaurant(restaurantId);
  },

  async create(restaurantId, { tableNumber }) {
    // Proveri da li broj stola već postoji
    const exists = await tableRepository.existsByTableNumber(restaurantId, tableNumber);

    if (exists) {
      throw AppError.conflict('Table number already exists', ErrorCodes.ALREADY_EXISTS);
    }

    // Generiši token
    const token = generateTableToken();

    return tableRepository.create({
      restaurantId,
      tableNumber,
      token
    });
  },

  async update(restaurantId, tableId, data) {
    // Proveri da li sto pripada restoranu
    const table = await tableRepository.findByIdAndRestaurant(tableId, restaurantId);

    if (!table) {
      throw AppError.notFound('Table not found', ErrorCodes.TABLE_NOT_FOUND);
    }

    // Ako se menja broj stola, proveri jedinstvenost
    if (data.tableNumber && data.tableNumber !== table.tableNumber) {
      const exists = await tableRepository.existsByTableNumber(
        restaurantId,
        data.tableNumber,
        tableId
      );

      if (exists) {
        throw AppError.conflict('Table number already exists', ErrorCodes.ALREADY_EXISTS);
      }
    }

    return tableRepository.update(tableId, data);
  },

  async delete(restaurantId, tableId) {
    // Proveri da li sto pripada restoranu
    const table = await tableRepository.findByIdAndRestaurant(tableId, restaurantId);

    if (!table) {
      throw AppError.notFound('Table not found', ErrorCodes.TABLE_NOT_FOUND);
    }

    return tableRepository.delete(tableId);
  },

  async resetToken(restaurantId, tableId) {
    // Proveri da li sto pripada restoranu
    const table = await tableRepository.findByIdAndRestaurant(tableId, restaurantId);

    if (!table) {
      throw AppError.notFound('Table not found', ErrorCodes.TABLE_NOT_FOUND);
    }

    const newToken = generateTableToken();

    return tableRepository.update(tableId, { token: newToken });
  },

  async getQRCode(restaurantId, tableId) {
    // Proveri da li sto pripada restoranu
    const table = await tableRepository.findByIdAndRestaurant(tableId, restaurantId);

    if (!table) {
      throw AppError.notFound('Table not found', ErrorCodes.TABLE_NOT_FOUND);
    }

    const qrBuffer = await generateQRCode(table.token);

    return {
      qrCode: qrBuffer,
      tableNumber: table.tableNumber
    };
  },

  async getAllQRCodes(restaurantId) {
    const tables = await tableRepository.findAllByRestaurant(restaurantId);
    const restaurant = await restaurantRepository.findById(restaurantId);

    if (tables.length === 0) {
      throw AppError.badRequest('No tables found');
    }

    const pdfBuffer = await generateQRCodesPDF(tables, restaurant.name);

    return pdfBuffer;
  },

  async bulkImport(restaurantId, tables) {
    // Dohvati postojeće brojeve stolova
    const existingNumbers = await tableRepository.getExistingTableNumbers(restaurantId);

    // Filtriraj duplikate
    const newTables = tables.filter((t) => !existingNumbers.has(t.tableNumber));
    const skipped = tables.length - newTables.length;

    if (newTables.length === 0) {
      return {
        imported: 0,
        skipped,
        message: 'All table numbers already exist'
      };
    }

    // Pripremi podatke sa generisanim tokenima
    const tablesToCreate = newTables.map((t) => ({
      restaurantId,
      tableNumber: t.tableNumber,
      isActive: t.isActive !== false,
      token: generateTableToken()
    }));

    // Kreiraj stolove
    const result = await tableRepository.createMany(tablesToCreate);

    return {
      imported: result.count,
      skipped
    };
  }
};

module.exports = tableService;
