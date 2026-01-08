const User = require('../../../shared/models/Users');
const Cost = require('../../../shared/models/Costs');
const Report = require('../../../shared/models/Reports');
const { isMonthInPast } = require('../utils/dateUtils');
const { formatReport } = require('../utils/reportUtils');

/*
 * Get monthly cost report
 *
 * Computed Design Pattern Implementation:
 * This endpoint implements the Computed Design Pattern for performance optimization.
 * When a report is requested for a past month (a month that has already ended),
 * the report is calculated once and stored in the Reports collection.
 * Subsequent requests for the same past month return the cached report.
 *
 * For the current month or future months, reports are calculated fresh each time
 * since new costs may still be added. The server does not allow adding costs
 * with past dates, ensuring that cached past month reports remain accurate.
 */
exports.getMonthlyReport = async (req, res) => {
  try {
    // Extract and validate query parameters
    const id = parseInt(req.query.id);
    const year = parseInt(req.query.year);
    const month = parseInt(req.query.month);

    // Validate that all required parameters are provided
    if (!req.query.id || !req.query.year || !req.query.month) {
      return res.status(400).json({
        id: 'VALIDATION_ERROR',
        message: 'Missing required query parameters: id, year, month'
      });
    }

    // Validate that parameters are valid numbers
    if (isNaN(id) || isNaN(year) || isNaN(month)) {
      return res.status(400).json({
        id: 'VALIDATION_ERROR',
        message: 'Query parameters id, year, and month must be valid numbers'
      });
    }

    // Validate month is between 1 and 12
    if (month < 1 || month > 12) {
      return res.status(400).json({
        id: 'VALIDATION_ERROR',
        message: 'Month must be between 1 and 12'
      });
    }

    // Check if user exists
    const userExists = await User.findOne({ id });
    if (!userExists) {
      return res.status(404).json({
        id: 'USER_NOT_FOUND',
        message: `User with id ${id} does not exist`
      });
    }

    // Check if this month is in the past
    const isPast = isMonthInPast(year, month);

    // If past month, check for cached report (Computed Pattern)
    if (isPast) {
      const cachedReport = await Report.findOne({ userid: id, year, month });

      // If cached report exists, return it immediately
      if (cachedReport) {
        return res.json({
          userid: cachedReport.userid,
          year: cachedReport.year,
          month: cachedReport.month,
          costs: cachedReport.costs
        });
      }
    }

    // Calculate report from Costs collection
    const costs = await Cost.find({ userid: id, year, month });

    // Format the report using utility function
    const report = formatReport(id, year, month, costs);

    // If past month, save to Reports collection for future requests
    if (isPast) {
      const newReport = new Report({
        userid: id,
        year,
        month,
        costs: report.costs,
        computedAt: new Date()
      });

      await newReport.save();
    }

    // Return the formatted report
    res.json(report);
  } catch (error) {
    // Return error in standard format
    res.status(500).json({
      id: 'REPORT_ERROR',
      message: `Failed to generate report: ${error.message}`
    });
  }
};
