const User = require('../../../shared/models/Users');
const Cost = require('../../../shared/models/Costs');

// Create a new user
exports.createUser = async (req, res) => {
  try {
    // Extract and validate required fields
    const { id, first_name, last_name, birthday } = req.body;

    // Validate that all required fields are provided
    if (!id || !first_name || !last_name || !birthday) {
      return res.status(400).json({
        id: 'VALIDATION_ERROR',
        message: 'Missing required fields: id, first_name, last_name, birthday'
      });
    }

    // Validate that id is a number
    if (typeof id !== 'number') {
      return res.status(400).json({
        id: 'VALIDATION_ERROR',
        message: 'User id must be a number'
      });
    }

    // Check if user with this id already exists
    const existingUser = await User.findOne({ id });
    if (existingUser) {
      return res.status(409).json({
        id: 'DUPLICATE_USER',
        message: `User with id ${id} already exists`
      });
    }

    // Create and save the new user
    const newUser = new User({
      id,
      first_name,
      last_name,
      birthday: new Date(birthday)
    });

    const savedUser = await newUser.save();

    // Return the created user
    res.status(201).json(savedUser);
  } catch (error) {
    // Return error in standard format
    res.status(500).json({
      id: 'USER_CREATE_ERROR',
      message: `Failed to create user: ${error.message}`
    });
  }
};

// Get specific user details with total costs
exports.getUserById = async (req, res) => {
  try {
    // Parse user id from URL parameter
    const userId = parseInt(req.params.id);

    // Validate that id is a valid number
    if (isNaN(userId)) {
      return res.status(400).json({
        id: 'VALIDATION_ERROR',
        message: 'User id must be a valid number'
      });
    }

    // Find user by id
    const user = await User.findOne({ id: userId });

    // Check if user exists
    if (!user) {
      return res.status(404).json({
        id: 'USER_NOT_FOUND',
        message: `User with id ${userId} not found`
      });
    }

    // Calculate total costs for this user
    const costs = await Cost.find({ userid: userId });
    const total = costs.reduce((sum, cost) => sum + cost.sum, 0);

    // Return user details with total
    res.json({
      first_name: user.first_name,
      last_name: user.last_name,
      id: user.id,
      total
    });
  } catch (error) {
    // Return error in standard format
    res.status(500).json({
      id: 'USER_FETCH_ERROR',
      message: `Failed to fetch user: ${error.message}`
    });
  }
};

// Get all users
exports.getAllUsers = async (req, res) => {
  try {
    // Fetch all users from the database
    const users = await User.find({});

    // Return users as JSON array
    res.json(users);
  } catch (error) {
    // Return error in standard format
    res.status(500).json({
      id: 'USERS_FETCH_ERROR',
      message: `Failed to fetch users: ${error.message}`
    });
  }
};
