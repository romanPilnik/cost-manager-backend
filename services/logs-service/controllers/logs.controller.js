const Log = require('../../../shared/models/Logs');

// Get all logs from database
exports.getAllLogs = async (req, res) => {
  try {
    // Fetch all logs from the Logs collection
    const logs = await Log.find({});

    // Return logs as JSON array
    res.json(logs);
  } catch (error) {
    // Return error in standard format
    res.status(500).json({
      id: 'LOGS_FETCH_ERROR',
      message: `Failed to fetch logs: ${error.message}`
    });
  }
};
