const pino = require('pino');
require('dotenv').config();

// Create and configure the Pino logger instance with MongoDB transport
const logger = pino({
  level: 'info',
  transport: {
    target: 'pino-mongodb',
    options: {
      uri: process.env.MONGODB_URI,
      collection: 'logs'
    }
  }
});

// Export the logger for use in all services
module.exports = logger;
