const express = require('express');
const router = express.Router();
const logsController = require('../controllers/logs.controller');

// GET /api/logs - Retrieve all logs
router.get('/logs', logsController.getAllLogs);

module.exports = router;
