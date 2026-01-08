const express = require('express');
const connectDB = require('../../shared/config/db');
const requestLogger = require('../../shared/middleware/requestLogger');
const costsRoutes = require('./routes/costs.routes');
require('dotenv').config();

// Create Express application
const app = express();

// Get port from environment variables or use default
const PORT = process.env.COSTS_PORT || 3003;

// Configure middleware
app.use(express.json());
app.use(requestLogger);

// Mount routes
app.use('/api', costsRoutes);

// Connect to database and start server
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Costs service running on port ${PORT}`);
  });
});
