const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const authenticate = require('../middleware/authenticate');
const validate = require('../middleware/validate');
const {
  summarySchema,
  topItemsSchema,
  hourlySchema,
  voiceStatsSchema,
  tableStatsSchema,
  cancellationSchema,
  prepTimeSchema,
  busiestDaysSchema,
  categoryRevenueSchema
} = require('../validators/analyticsValidator');

// Sve rute zahtevaju autentifikaciju
router.use(authenticate);

// Summary - promet, broj narudžbina, prosek
router.get('/summary', validate(summarySchema), analyticsController.getSummary);

// Top stavke po prodaji
router.get('/top-items', validate(topItemsSchema), analyticsController.getTopItems);

// Distribucija po satima
router.get('/hourly', validate(hourlySchema), analyticsController.getHourlyDistribution);

// Voice vs Text statistika
router.get('/voice-stats', validate(voiceStatsSchema), analyticsController.getVoiceStats);

// Statistika po stolovima
router.get('/tables', validate(tableStatsSchema), analyticsController.getTableStats);

// Stopa otkazivanja
router.get('/cancellation', validate(cancellationSchema), analyticsController.getCancellationStats);

// Prosečno vreme pripreme
router.get('/prep-time', validate(prepTimeSchema), analyticsController.getAvgPrepTime);

// Najprometniji dani
router.get('/busiest-days', validate(busiestDaysSchema), analyticsController.getBusiestDays);

// Promet po kategorijama
router.get(
  '/category-revenue',
  validate(categoryRevenueSchema),
  analyticsController.getCategoryRevenue
);

module.exports = router;
