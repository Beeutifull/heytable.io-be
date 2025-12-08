const asyncHandler = require('../middleware/asyncHandler');
const templateService = require('../services/templateService');
const restaurantRepository = require('../repositories/restaurantRepository');
const { success } = require('../utils/response');

const onboardingController = {
  getMenuTemplate: asyncHandler(async (req, res) => {
    const csv = templateService.getMenuTemplate();

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="menu-template.csv"');
    return res.send(csv);
  }),

  getTablesTemplate: asyncHandler(async (req, res) => {
    const csv = templateService.getTablesTemplate();

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="tables-template.csv"');
    return res.send(csv);
  }),

  // Generiši stolove automatski (npr. 10 stolova)
  generateTables: asyncHandler(async (req, res) => {
    const { count = 10, prefix = 'Sto' } = req.query;
    const tables = templateService.generateTableNumbers(Math.min(parseInt(count), 100), prefix);
    return success(res, { tables });
  }),

  // Dobij status onboardinga
  getStatus: asyncHandler(async (req, res) => {
    const restaurant = await restaurantRepository.findById(req.user.restaurantId);
    return success(res, {
      hasCompletedOnboarding: restaurant.hasCompletedOnboarding
    });
  }),

  // Završi onboarding
  complete: asyncHandler(async (req, res) => {
    await restaurantRepository.update(req.user.restaurantId, {
      hasCompletedOnboarding: true
    });
    return success(res, { message: 'Onboarding completed' });
  })
};

module.exports = onboardingController;
