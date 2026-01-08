const express = require('express');
const connectDB = require('../../shared/config/db');
const requestLogger = require('../../shared/middleware/requestLogger');
const usersRoutes = require('./routes/users.routes');
require('dotenv').config();

// Create Express application
const app = express();

// Get port from environment variables or use default
const PORT = process.env.USERS_PORT || 3002;

// Configure middleware
app.use(express.json());
app.use(requestLogger);

// Mount routes
app.use('/api', usersRoutes);

// Connect to database and start server
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Users service running on port ${PORT}`);
  });
});
