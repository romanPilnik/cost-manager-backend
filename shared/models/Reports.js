const mongoose = require('mongoose');

// Define the schema for the Reports collection (Computed Design Pattern)
const reportSchema = new mongoose.Schema({
  // User ID this report belongs to
  userid: {
    type: Number,
    required: true
  },
  // Year of the report
  year: {
    type: Number,
    required: true
  },
  // Month of the report (1-12)
  month: {
    type: Number,
    required: true
  },
  // Computed costs data grouped by category
  costs: {
    type: Array,
    required: true
  },
  // Timestamp when the report was computed and cached
  computedAt: {
    type: Date,
    required: true,
    default: Date.now
  }
});

// Create compound unique index on userid, year, and month
reportSchema.index({ userid: 1, year: 1, month: 1 }, { unique: true });

// Create and export the Report model
const Report = mongoose.model('Report', reportSchema);

module.exports = Report;
