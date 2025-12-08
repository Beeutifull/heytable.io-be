const asyncHandler = require('../middleware/asyncHandler');
const tableService = require('../services/tableService');
const { success, created, noContent } = require('../utils/response');

const tableController = {
  getAll: asyncHandler(async (req, res) => {
    const tables = await tableService.getAll(req.user.restaurantId);
    return success(res, tables);
  }),

  create: asyncHandler(async (req, res) => {
    const table = await tableService.create(req.user.restaurantId, req.body);
    return created(res, table);
  }),

  update: asyncHandler(async (req, res) => {
    const table = await tableService.update(req.user.restaurantId, req.params.id, req.body);
    return success(res, table);
  }),

  delete: asyncHandler(async (req, res) => {
    await tableService.delete(req.user.restaurantId, req.params.id);
    return noContent(res);
  }),

  resetToken: asyncHandler(async (req, res) => {
    const table = await tableService.resetToken(req.user.restaurantId, req.params.id);
    return success(res, table);
  }),

  getQRCode: asyncHandler(async (req, res) => {
    const { qrCode, tableNumber } = await tableService.getQRCode(
      req.user.restaurantId,
      req.params.id
    );

    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Content-Disposition', `inline; filename="table-${tableNumber}-qr.png"`);
    return res.send(qrCode);
  }),

  getAllQRCodes: asyncHandler(async (req, res) => {
    const pdfBuffer = await tableService.getAllQRCodes(req.user.restaurantId);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="qr-codes.pdf"');
    return res.send(pdfBuffer);
  }),

  bulkImport: asyncHandler(async (req, res) => {
    const result = await tableService.bulkImport(req.user.restaurantId, req.body.tables);
    return created(res, result);
  })
};

module.exports = tableController;
