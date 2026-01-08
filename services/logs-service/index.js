const express = require('express');
const connectDB = require('../../shared/config/db');
const requestLogger = require('../../shared/middleware/requestLogger');
const logsRoutes = require('./routes/logs.routes');
require('dotenv').config();

// Create Express application
const app = express();

// Get port from environment variables or use default
const PORT = process.env.LOGS_PORT || 3001;

// Configure middleware
app.use(express.json());
app.use(requestLogger);

// Mount routes
app.use('/api', logsRoutes);

// Connect to database and start server
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Logs service running on port ${PORT}`);
  });
});
