const express = require('express');
const router = express.Router();
const costsController = require('../controllers/costs.controller');
const reportController = require('../controllers/report.controller');

// POST /api/add - Create new cost item
router.post('/add', costsController.createCost);

// GET /api/report - Get monthly cost report (with Computed Pattern)
router.get('/report', reportController.getMonthlyReport);

module.exports = router;
