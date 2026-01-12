const request = require('supertest');
const express = require('express');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const costsRoutes = require('../routes/costs.routes');
const User = require('../../../shared/models/Users');
const Cost = require('../../../shared/models/Costs');
const Report = require('../../../shared/models/Reports');

// Create Express app for testing
const app = express();
app.use(express.json());
app.use('/api', costsRoutes);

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

// Clear all collections after each test
afterEach(async () => {
  await User.deleteMany({});
  await Cost.deleteMany({});
  await Report.deleteMany({});
});

describe('POST /api/add - Add Cost Item', () => {
  // Test successful cost creation
  test('should create a new cost item successfully', async () => {
    // First create a user
    const user = await User.create({
      id: 123123,
      first_name: 'John',
      last_name: 'Doe',
      birthday: new Date('1990-01-01')
    });

    const costData = {
      description: 'Weekly groceries',
      category: 'food',
      userid: 123123,
      sum: 150.50
    };

    const response = await request(app)
      .post('/api/add')
      .send(costData)
      .expect(201);

    // Verify response structure
    expect(response.body).toHaveProperty('_id');
    expect(response.body.description).toBe(costData.description);
    expect(response.body.category).toBe(costData.category);
    expect(response.body.userid).toBe(costData.userid);
    expect(response.body.sum).toBe(costData.sum);
    expect(response.body).toHaveProperty('year');
    expect(response.body).toHaveProperty('month');
    expect(response.body).toHaveProperty('day');
  });

  // Test with explicit date
  test('should create cost item with provided date', async () => {
    await User.create({
      id: 123123,
      first_name: 'John',
      last_name: 'Doe',
      birthday: new Date('1990-01-01')
    });

    const today = new Date();
    const costData = {
      description: 'Gym membership',
      category: 'sports',
      userid: 123123,
      sum: 50,
      year: today.getFullYear(),
      month: today.getMonth() + 1,
      day: today.getDate()
    };

    const response = await request(app)
      .post('/api/add')
      .send(costData)
      .expect(201);

    expect(response.body.year).toBe(costData.year);
    expect(response.body.month).toBe(costData.month);
    expect(response.body.day).toBe(costData.day);
  });

  // Test missing required fields
  test('should return 400 when required fields are missing', async () => {
    const incompleteCostData = {
      description: 'Test',
      category: 'food'
      // Missing userid and sum
    };

    const response = await request(app)
      .post('/api/add')
      .send(incompleteCostData)
      .expect(400);

    expect(response.body).toHaveProperty('id');
    expect(response.body).toHaveProperty('message');
    expect(response.body.id).toBe('VALIDATION_ERROR');
  });

  // Test invalid category
  test('should return 400 for invalid category', async () => {
    await User.create({
      id: 123123,
      first_name: 'John',
      last_name: 'Doe',
      birthday: new Date('1990-01-01')
    });

    const costData = {
      description: 'Test',
      category: 'invalid_category',
      userid: 123123,
      sum: 100
    };

    const response = await request(app)
      .post('/api/add')
      .send(costData)
      .expect(400);

    expect(response.body.id).toBe('VALIDATION_ERROR');
    expect(response.body.message).toContain('Invalid category');
  });

  // Test non-existent user
  test('should return 404 when user does not exist', async () => {
    const costData = {
      description: 'Test',
      category: 'food',
      userid: 999999,
      sum: 100
    };

    const response = await request(app)
      .post('/api/add')
      .send(costData)
      .expect(404);

    expect(response.body.id).toBe('USER_NOT_FOUND');
  });

  // Test past date rejection
  test('should return 400 when adding cost with past date', async () => {
    await User.create({
      id: 123123,
      first_name: 'John',
      last_name: 'Doe',
      birthday: new Date('1990-01-01')
    });

    const costData = {
      description: 'Past expense',
      category: 'food',
      userid: 123123,
      sum: 50,
      year: 2020,
      month: 1,
      day: 1
    };

    const response = await request(app)
      .post('/api/add')
      .send(costData)
      .expect(400);

    expect(response.body.id).toBe('VALIDATION_ERROR');
    expect(response.body.message).toContain('past');
  });

  // Test all valid categories
  test('should accept all valid categories', async () => {
    await User.create({
      id: 123123,
      first_name: 'John',
      last_name: 'Doe',
      birthday: new Date('1990-01-01')
    });

    const categories = ['food', 'health', 'housing', 'sports', 'education'];

    for (const category of categories) {
      const costData = {
        description: `Test ${category}`,
        category: category,
        userid: 123123,
        sum: 50
      };

      const response = await request(app)
        .post('/api/add')
        .send(costData)
        .expect(201);

      expect(response.body.category).toBe(category);
    }
  });
});

describe('GET /api/report - Get Monthly Report', () => {
  // Test successful report generation
  test('should generate monthly report for existing user', async () => {
    // Create user
    await User.create({
      id: 123123,
      first_name: 'John',
      last_name: 'Doe',
      birthday: new Date('1990-01-01')
    });

    // Add some costs
    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth() + 1;

    await Cost.create({
      description: 'Groceries',
      category: 'food',
      userid: 123123,
      sum: 50,
      year: currentYear,
      month: currentMonth,
      day: 15
    });

    await Cost.create({
      description: 'Doctor visit',
      category: 'health',
      userid: 123123,
      sum: 100,
      year: currentYear,
      month: currentMonth,
      day: 20
    });

    const response = await request(app)
      .get('/api/report')
      .query({ id: 123123, year: currentYear, month: currentMonth })
      .expect(200);

    // Verify report structure
    expect(response.body).toHaveProperty('userid', 123123);
    expect(response.body).toHaveProperty('year', currentYear);
    expect(response.body).toHaveProperty('month', currentMonth);
    expect(response.body).toHaveProperty('costs');
    expect(Array.isArray(response.body.costs)).toBe(true);

    // Verify all categories are present
    const categories = ['food', 'education', 'health', 'housing', 'sports'];
    expect(response.body.costs).toHaveLength(categories.length);

    // Find food category and verify cost
    const foodCategory = response.body.costs.find(c => c.food !== undefined);
    expect(foodCategory).toBeDefined();
    expect(foodCategory.food).toHaveLength(1);
    expect(foodCategory.food[0]).toMatchObject({
      sum: 50,
      description: 'Groceries',
      day: 15
    });
  });

  // Test report with no costs
  test('should return empty categories when no costs exist', async () => {
    await User.create({
      id: 123123,
      first_name: 'John',
      last_name: 'Doe',
      birthday: new Date('1990-01-01')
    });

    const today = new Date();
    const response = await request(app)
      .get('/api/report')
      .query({ id: 123123, year: today.getFullYear(), month: today.getMonth() + 1 })
      .expect(200);

    // All categories should be empty arrays
    response.body.costs.forEach(categoryObj => {
      const categoryArray = Object.values(categoryObj)[0];
      expect(Array.isArray(categoryArray)).toBe(true);
      expect(categoryArray).toHaveLength(0);
    });
  });

  // Test missing query parameters
  test('should return 400 when query parameters are missing', async () => {
    const response = await request(app)
      .get('/api/report')
      .query({ id: 123123, year: 2025 })
      // Missing month
      .expect(400);

    expect(response.body.id).toBe('VALIDATION_ERROR');
  });

  // Test invalid month value
  test('should return 400 for invalid month', async () => {
    const response = await request(app)
      .get('/api/report')
      .query({ id: 123123, year: 2025, month: 13 })
      .expect(400);

    expect(response.body.id).toBe('VALIDATION_ERROR');
    expect(response.body.message).toContain('Month must be between 1 and 12');
  });

  // Test non-existent user
  test('should return 404 for non-existent user', async () => {
    const response = await request(app)
      .get('/api/report')
      .query({ id: 999999, year: 2025, month: 1 })
      .expect(404);

    expect(response.body.id).toBe('USER_NOT_FOUND');
  });

  // Test Computed Design Pattern - cached report retrieval
  test('should cache report for past months (Computed Pattern)', async () => {
    await User.create({
      id: 123123,
      first_name: 'John',
      last_name: 'Doe',
      birthday: new Date('1990-01-01')
    });

    // Create cost for a past month
    await Cost.create({
      description: 'Old expense',
      category: 'food',
      userid: 123123,
      sum: 75,
      year: 2024,
      month: 1,
      day: 15
    });

    // First request - should generate and cache the report
    const firstResponse = await request(app)
      .get('/api/report')
      .query({ id: 123123, year: 2024, month: 1 })
      .expect(200);

    // Verify report was saved to Reports collection
    const cachedReport = await Report.findOne({ userid: 123123, year: 2024, month: 1 });
    expect(cachedReport).toBeTruthy();
    expect(cachedReport.computedAt).toBeDefined();

    // Second request - should retrieve from cache
    const secondResponse = await request(app)
      .get('/api/report')
      .query({ id: 123123, year: 2024, month: 1 })
      .expect(200);

    // Both responses should be identical
    expect(secondResponse.body).toEqual(firstResponse.body);
  });

  // Test multiple costs in same category
  test('should group multiple costs by category', async () => {
    await User.create({
      id: 123123,
      first_name: 'John',
      last_name: 'Doe',
      birthday: new Date('1990-01-01')
    });

    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth() + 1;

    // Add multiple food costs
    await Cost.create({
      description: 'Breakfast',
      category: 'food',
      userid: 123123,
      sum: 10,
      year: currentYear,
      month: currentMonth,
      day: 1
    });

    await Cost.create({
      description: 'Lunch',
      category: 'food',
      userid: 123123,
      sum: 15,
      year: currentYear,
      month: currentMonth,
      day: 2
    });

    await Cost.create({
      description: 'Dinner',
      category: 'food',
      userid: 123123,
      sum: 20,
      year: currentYear,
      month: currentMonth,
      day: 3
    });

    const response = await request(app)
      .get('/api/report')
      .query({ id: 123123, year: currentYear, month: currentMonth })
      .expect(200);

    const foodCategory = response.body.costs.find(c => c.food !== undefined);
    expect(foodCategory.food).toHaveLength(3);
  });
});
