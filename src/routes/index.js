const express = require('express');
const router = express.Router();

const authRoutes = require('./authRoutes');
const menuRoutes = require('./menuRoutes');
const tableRoutes = require('./tableRoutes');
const orderRoutes = require('./orderRoutes');
const categoryRoutes = require('./categoryRoutes');
const onboardingRoutes = require('./onboardingRoutes');
const publicRoutes = require('./publicRoutes');
const analyticsRoutes = require('./analyticsRoutes');

router.use('/auth', authRoutes);
router.use('/menu', menuRoutes);
router.use('/tables', tableRoutes);
router.use('/orders', orderRoutes);
router.use('/categories', categoryRoutes);
router.use('/onboarding', onboardingRoutes);
router.use('/public', publicRoutes);
router.use('/analytics', analyticsRoutes);

module.exports = router;
