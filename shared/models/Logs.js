const mongoose = require('mongoose');

// Define the schema for the Logs collection
const logSchema = new mongoose.Schema({
  // Log level (info, warn, error, etc.)
  level: {
    type: String,
    required: true
  },
  // Timestamp when the log was created
  time: {
    type: Date,
    required: true,
    default: Date.now
  },
  // Log message content
  message: {
    type: String,
    required: true
  },
  // Request information (if applicable)
  req: {
    type: mongoose.Schema.Types.Mixed
  },
  // Response information (if applicable)
  res: {
    type: mongoose.Schema.Types.Mixed
  }
});

// Create and export the Log model
const Log = mongoose.model('Log', logSchema);

module.exports = Log;
