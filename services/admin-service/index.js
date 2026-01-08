const express = require('express');
const requestLogger = require('../../shared/middleware/requestLogger');
const adminRoutes = require('./routes/admin.routes');
require('dotenv').config();

// Create Express application
const app = express();

// Get port from environment variables or use default
const PORT = process.env.ADMIN_PORT || 3004;

// Configure middleware
app.use(express.json());
app.use(requestLogger);

// Mount routes
app.use('/api', adminRoutes);

// Start server (no database connection needed)
app.listen(PORT, () => {
  console.log(`Admin service running on port ${PORT}`);
});
