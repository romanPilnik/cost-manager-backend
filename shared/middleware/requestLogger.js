const logger = require('../utils/logger');

// Middleware to log every HTTP request
const requestLogger = (req, res, next) => {
  // Log the incoming request details
  logger.info({
    method: req.method,
    path: req.path,
    body: req.body,
    timestamp: new Date().toISOString()
  }, 'HTTP Request received');

  // Continue to the next middleware or route handler
  next();
};

// Export the middleware function
module.exports = requestLogger;
