const mongoose = require('mongoose');

// Define the schema for the Costs collection
const costSchema = new mongoose.Schema({
  // Description of the cost item
  description: {
    type: String,
    required: true
  },
  // Category of the cost (must be one of the predefined values)
  category: {
    type: String,
    required: true,
    enum: ['food', 'health', 'housing', 'sports', 'education']
  },
  // User ID this cost belongs to (references Users.id)
  userid: {
    type: Number,
    required: true
  },
  // Cost amount (using Number for Double type)
  sum: {
    type: Number,
    required: true
  },
  // Year when the cost was incurred
  year: {
    type: Number,
    required: true
  },
  // Month when the cost was incurred (1-12)
  month: {
    type: Number,
    required: true
  },
  // Day of month when the cost was incurred
  day: {
    type: Number,
    required: true
  }
});

// Create and export the Cost model
const Cost = mongoose.model('Cost', costSchema);

module.exports = Cost;
