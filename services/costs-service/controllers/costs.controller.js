const User = require('../../../shared/models/Users');
const Cost = require('../../../shared/models/Costs');

// Create a new cost item
exports.createCost = async (req, res) => {
  try {
    // Extract fields from request body
    const { description, category, userid, sum, year, month, day } = req.body;

    // Validate required fields
    if (!description || !category || !userid || sum === undefined) {
      return res.status(400).json({
        id: 'VALIDATION_ERROR',
        message: 'Missing required fields: description, category, userid, sum'
      });
    }

    // Validate category is one of the allowed values
    const validCategories = ['food', 'health', 'housing', 'sports', 'education'];
    if (!validCategories.includes(category)) {
      return res.status(400).json({
        id: 'VALIDATION_ERROR',
        message: `Invalid category. Must be one of: ${validCategories.join(', ')}`
      });
    }

    // Check if user exists
    const userExists = await User.findOne({ id: userid });
    if (!userExists) {
      return res.status(404).json({
        id: 'USER_NOT_FOUND',
        message: `User with id ${userid} does not exist`
      });
    }

    // Get current date for comparison and defaults
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1;
    const currentDay = now.getDate();

    // Use provided date or default to current date
    const costYear = year || currentYear;
    const costMonth = month || currentMonth;
    const costDay = day || currentDay;

    // Create date object for the cost
    const costDate = new Date(costYear, costMonth - 1, costDay);
    const todayStart = new Date(currentYear, currentMonth - 1, currentDay);

    // Validate date is not in the past (allow today and future)
    if (costDate < todayStart) {
      return res.status(400).json({
        id: 'VALIDATION_ERROR',
        message: 'Cannot add costs for past dates. Only today and future dates are allowed.'
      });
    }

    // Create and save the new cost
    const newCost = new Cost({
      description,
      category,
      userid,
      sum,
      year: costYear,
      month: costMonth,
      day: costDay
    });

    const savedCost = await newCost.save();

    // Return the created cost
    res.status(201).json(savedCost);
  } catch (error) {
    // Return error in standard format
    res.status(500).json({
      id: 'COST_CREATE_ERROR',
      message: `Failed to create cost: ${error.message}`
    });
  }
};
