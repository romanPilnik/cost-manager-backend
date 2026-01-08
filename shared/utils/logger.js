const pino = require('pino');
const pinoMongoDB = require('pino-mongodb');
require('dotenv').config();

// Create a stream that writes to MongoDB
const stream = pinoMongoDB.create({
  uri: process.env.MONGODB_URI,
  collection: 'logs'
});

// Create and configure the Pino logger instance
const logger = pino({
  level: 'info'
}, stream);

// Export the logger for use in all services
module.exports = logger;
