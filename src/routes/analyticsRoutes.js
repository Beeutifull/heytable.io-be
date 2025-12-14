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
  tableStatsSchema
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

module.exports = router;
