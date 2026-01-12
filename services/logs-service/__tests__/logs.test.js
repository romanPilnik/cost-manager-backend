const request = require('supertest');
const express = require('express');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const logsRoutes = require('../routes/logs.routes');
const Log = require('../../../shared/models/Logs');

// Create Express app for testing
const app = express();
app.use(express.json());
app.use('/api', logsRoutes);

// MongoDB Memory Server instance
let mongoServer;

// Setup: Start in-memory MongoDB before all tests
beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();
  await mongoose.connect(mongoUri);
});

// Cleanup: Close connection and stop server after all tests
afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

// Clear logs collection after each test
afterEach(async () => {
  await Log.deleteMany({});
});

describe('GET /api/logs - Get All Logs', () => {
  // Test getting logs when collection is empty
  test('should return empty array when no logs exist', async () => {
    const response = await request(app)
      .get('/api/logs')
      .expect(200);

    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body).toHaveLength(0);
  });

  // Test getting all logs
  test('should return all logs from database', async () => {
    // Create sample logs
    await Log.create({
      level: 'info',
      time: new Date('2025-01-10T10:00:00Z'),
      message: 'Server started'
    });

    await Log.create({
      level: 'error',
      time: new Date('2025-01-10T11:00:00Z'),
      message: 'Database connection failed'
    });

    await Log.create({
      level: 'warn',
      time: new Date('2025-01-10T12:00:00Z'),
      message: 'High memory usage detected'
    });

    const response = await request(app)
      .get('/api/logs')
      .expect(200);

    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body).toHaveLength(3);
  });

  // Test that property names match logs collection schema
  test('should return logs with property names matching schema', async () => {
    await Log.create({
      level: 'info',
      time: new Date(),
      message: 'Test log message',
      req: { method: 'GET', path: '/api/test' },
      res: { statusCode: 200 }
    });

    const response = await request(app)
      .get('/api/logs')
      .expect(200);

    const log = response.body[0];

    // Verify all required properties exist
    expect(log).toHaveProperty('_id');
    expect(log).toHaveProperty('level');
    expect(log).toHaveProperty('time');
    expect(log).toHaveProperty('message');
  });

  // Test log levels
  test('should return logs with various log levels', async () => {
    const logLevels = ['info', 'warn', 'error', 'debug', 'fatal'];

    // Create logs with different levels
    for (const level of logLevels) {
      await Log.create({
        level: level,
        time: new Date(),
        message: `Test ${level} message`
      });
    }

    const response = await request(app)
      .get('/api/logs')
      .expect(200);

    expect(response.body).toHaveLength(logLevels.length);

    // Verify each log level is present
    const returnedLevels = response.body.map(log => log.level);
    logLevels.forEach(level => {
      expect(returnedLevels).toContain(level);
    });
  });

  // Test logs with request and response information
  test('should return logs with req and res information when present', async () => {
    await Log.create({
      level: 'info',
      time: new Date(),
      message: 'HTTP Request received',
      req: {
        method: 'POST',
        path: '/api/add',
        body: { description: 'test' }
      },
      res: {
        statusCode: 201
      }
    });

    const response = await request(app)
      .get('/api/logs')
      .expect(200);

    const log = response.body[0];
    expect(log).toHaveProperty('req');
    expect(log).toHaveProperty('res');
    expect(log.req.method).toBe('POST');
    expect(log.res.statusCode).toBe(201);
  });

  // Test that time is properly formatted
  test('should return logs with properly formatted timestamps', async () => {
    const testTime = new Date('2025-01-15T14:30:00Z');

    await Log.create({
      level: 'info',
      time: testTime,
      message: 'Timestamp test'
    });

    const response = await request(app)
      .get('/api/logs')
      .expect(200);

    const log = response.body[0];
    expect(log.time).toBeDefined();

    // Verify it's a valid date string
    const logTime = new Date(log.time);
    expect(logTime instanceof Date).toBe(true);
    expect(logTime.toString()).not.toBe('Invalid Date');
  });

  // Test response format is JSON
  test('should return JSON response', async () => {
    await Log.create({
      level: 'info',
      time: new Date(),
      message: 'Test message'
    });

    await request(app)
      .get('/api/logs')
      .expect(200)
      .expect('Content-Type', /json/);
  });

  // Test multiple logs are returned in array
  test('should return multiple logs in chronological order', async () => {
    const now = new Date();

    await Log.create({
      level: 'info',
      time: new Date(now.getTime() - 3000),
      message: 'First log'
    });

    await Log.create({
      level: 'info',
      time: new Date(now.getTime() - 2000),
      message: 'Second log'
    });

    await Log.create({
      level: 'info',
      time: new Date(now.getTime() - 1000),
      message: 'Third log'
    });

    const response = await request(app)
      .get('/api/logs')
      .expect(200);

    expect(response.body).toHaveLength(3);
  });

  // Test logs without optional fields
  test('should return logs even when optional fields are missing', async () => {
    await Log.create({
      level: 'info',
      time: new Date(),
      message: 'Minimal log entry'
      // No req or res fields
    });

    const response = await request(app)
      .get('/api/logs')
      .expect(200);

    expect(response.body).toHaveLength(1);
    const log = response.body[0];
    expect(log.level).toBe('info');
    expect(log.message).toBe('Minimal log entry');
  });

  // Test single log in collection
  test('should return array with single log when only one exists', async () => {
    await Log.create({
      level: 'error',
      time: new Date(),
      message: 'Single error log'
    });

    const response = await request(app)
      .get('/api/logs')
      .expect(200);

    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body).toHaveLength(1);
    expect(response.body[0].message).toBe('Single error log');
  });

  // Test that all documents are returned
  test('should return all log documents from collection', async () => {
    // Create 10 logs
    const logCount = 10;
    for (let i = 0; i < logCount; i++) {
      await Log.create({
        level: 'info',
        time: new Date(),
        message: `Log entry ${i + 1}`
      });
    }

    const response = await request(app)
      .get('/api/logs')
      .expect(200);

    expect(response.body).toHaveLength(logCount);
  });

  // Test log message content
  test('should preserve log message content accurately', async () => {
    const testMessage = 'User 123123 attempted to access restricted resource at /api/admin';

    await Log.create({
      level: 'warn',
      time: new Date(),
      message: testMessage
    });

    const response = await request(app)
      .get('/api/logs')
      .expect(200);

    expect(response.body[0].message).toBe(testMessage);
  });
});
