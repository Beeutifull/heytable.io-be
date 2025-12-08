const express = require('express');
const router = express.Router();
const onboardingController = require('../controllers/onboardingController');
const authenticate = require('../middleware/authenticate');

// Sve rute zahtevaju autentifikaciju
router.use(authenticate);

// GET /api/onboarding/status - Status onboardinga
router.get('/status', onboardingController.getStatus);

// POST /api/onboarding/complete - Završi onboarding
router.post('/complete', onboardingController.complete);

// GET /api/onboarding/templates/menu - Download menu CSV template
router.get('/templates/menu', onboardingController.getMenuTemplate);

// GET /api/onboarding/templates/tables - Download tables CSV template
router.get('/templates/tables', onboardingController.getTablesTemplate);

// GET /api/onboarding/generate-tables?count=10&prefix=Sto - Generiši niz stolova
router.get('/generate-tables', onboardingController.generateTables);

module.exports = router;
