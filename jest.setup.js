// Jest setup file - runs before all tests
require('dotenv').config();

// Set test environment variables
process.env.NODE_ENV = 'test';

// Suppress console logs during tests (optional - uncomment if needed)
// global.console = {
//   ...console,
//   log: jest.fn(),
//   debug: jest.fn(),
//   info: jest.fn(),
//   warn: jest.fn(),
//   error: jest.fn(),
// };

// Increase timeout for MongoDB operations
jest.setTimeout(30000);
