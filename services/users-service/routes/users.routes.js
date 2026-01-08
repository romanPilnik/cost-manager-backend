const express = require('express');
const router = express.Router();
const usersController = require('../controllers/users.controller');

// POST /api/add - Create new user
router.post('/add', usersController.createUser);

// GET /api/users - Get all users
router.get('/users', usersController.getAllUsers);

// GET /api/users/:id - Get user by id with total costs
router.get('/users/:id', usersController.getUserById);

module.exports = router;
