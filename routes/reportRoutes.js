// File: routes/reportRoutes.js
const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');

// Lindungi semua rute di bawah ini
router.use(protect);

// /api/reports/daily
router.get('/daily', reportController.getDailyReport);

// /api/reports/monthly
router.get('/monthly', reportController.getDetailedMonthlyReport);

module.exports = router;