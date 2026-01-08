const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin.controller');

// GET /api/about - Get developer team information
router.get('/about', adminController.getAbout);

module.exports = router;
