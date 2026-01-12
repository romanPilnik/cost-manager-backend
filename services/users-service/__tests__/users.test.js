const request = require('supertest');
const express = require('express');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const usersRoutes = require('../routes/users.routes');
const User = require('../../../shared/models/Users');
const Cost = require('../../../shared/models/Costs');

// Create Express app for testing
const app = express();
app.use(express.json());
app.use('/api', usersRoutes);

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
});

describe('POST /api/add - Add User', () => {
  // Test successful user creation
  test('should create a new user successfully', async () => {
    const userData = {
      id: 123123,
      first_name: 'John',
      last_name: 'Doe',
      birthday: '1990-01-01'
    };

    const response = await request(app)
      .post('/api/add')
      .send(userData)
      .expect(201);

    // Verify response structure
    expect(response.body).toHaveProperty('_id');
    expect(response.body.id).toBe(userData.id);
    expect(response.body.first_name).toBe(userData.first_name);
    expect(response.body.last_name).toBe(userData.last_name);
    expect(response.body).toHaveProperty('birthday');
  });

  // Test missing required fields
  test('should return 400 when required fields are missing', async () => {
    const incompleteUserData = {
      id: 123123,
      first_name: 'John'
      // Missing last_name and birthday
    };

    const response = await request(app)
      .post('/api/add')
      .send(incompleteUserData)
      .expect(400);

    expect(response.body).toHaveProperty('id');
    expect(response.body).toHaveProperty('message');
    expect(response.body.id).toBe('VALIDATION_ERROR');
  });

  // Test duplicate user ID
  test('should return 409 when user with same ID already exists', async () => {
    // Create first user
    await User.create({
      id: 123123,
      first_name: 'John',
      last_name: 'Doe',
      birthday: new Date('1990-01-01')
    });

    // Try to create user with same ID
    const duplicateUserData = {
      id: 123123,
      first_name: 'Jane',
      last_name: 'Smith',
      birthday: '1992-05-15'
    };

    const response = await request(app)
      .post('/api/add')
      .send(duplicateUserData)
      .expect(409);

    expect(response.body.id).toBe('DUPLICATE_USER');
  });

  // Test with all valid fields
  test('should create user with all fields properly formatted', async () => {
    const userData = {
      id: 456456,
      first_name: 'Alice',
      last_name: 'Johnson',
      birthday: '1985-12-25'
    };

    const response = await request(app)
      .post('/api/add')
      .send(userData)
      .expect(201);

    expect(response.body.id).toBe(456456);
    expect(response.body.first_name).toBe('Alice');
    expect(response.body.last_name).toBe('Johnson');
  });

  // Test with string ID (should fail validation)
  test('should return 400 when id is not a number', async () => {
    const userData = {
      id: 'not-a-number',
      first_name: 'John',
      last_name: 'Doe',
      birthday: '1990-01-01'
    };

    const response = await request(app)
      .post('/api/add')
      .send(userData)
      .expect(400);

    expect(response.body.id).toBe('VALIDATION_ERROR');
  });
});

describe('GET /api/users/:id - Get User Details', () => {
  // Test getting user details without costs
  test('should return user details with zero total costs', async () => {
    await User.create({
      id: 123123,
      first_name: 'John',
      last_name: 'Doe',
      birthday: new Date('1990-01-01')
    });

    const response = await request(app)
      .get('/api/users/123123')
      .expect(200);

    expect(response.body).toEqual({
      first_name: 'John',
      last_name: 'Doe',
      id: 123123,
      total: 0
    });
  });

  // Test getting user details with costs
  test('should return user details with calculated total costs', async () => {
    await User.create({
      id: 123123,
      first_name: 'John',
      last_name: 'Doe',
      birthday: new Date('1990-01-01')
    });

    // Add some costs for this user
    await Cost.create({
      description: 'Groceries',
      category: 'food',
      userid: 123123,
      sum: 50,
      year: 2025,
      month: 1,
      day: 15
    });

    await Cost.create({
      description: 'Gym',
      category: 'sports',
      userid: 123123,
      sum: 75.50,
      year: 2025,
      month: 1,
      day: 20
    });

    await Cost.create({
      description: 'Rent',
      category: 'housing',
      userid: 123123,
      sum: 1000,
      year: 2025,
      month: 2,
      day: 1
    });

    const response = await request(app)
      .get('/api/users/123123')
      .expect(200);

    expect(response.body).toEqual({
      first_name: 'John',
      last_name: 'Doe',
      id: 123123,
      total: 1125.50
    });
  });

  // Test non-existent user
  test('should return 404 for non-existent user', async () => {
    const response = await request(app)
      .get('/api/users/999999')
      .expect(404);

    expect(response.body.id).toBe('USER_NOT_FOUND');
    expect(response.body).toHaveProperty('message');
  });

  // Test invalid user ID format
  test('should return 400 for invalid user ID format', async () => {
    const response = await request(app)
      .get('/api/users/invalid-id')
      .expect(400);

    expect(response.body.id).toBe('VALIDATION_ERROR');
  });

  // Test that only costs for specified user are counted
  test('should only count costs for the specified user', async () => {
    // Create two users
    await User.create({
      id: 123123,
      first_name: 'John',
      last_name: 'Doe',
      birthday: new Date('1990-01-01')
    });

    await User.create({
      id: 456456,
      first_name: 'Jane',
      last_name: 'Smith',
      birthday: new Date('1992-05-15')
    });

    // Add costs for both users
    await Cost.create({
      description: 'John expense',
      category: 'food',
      userid: 123123,
      sum: 100,
      year: 2025,
      month: 1,
      day: 15
    });

    await Cost.create({
      description: 'Jane expense',
      category: 'food',
      userid: 456456,
      sum: 200,
      year: 2025,
      month: 1,
      day: 15
    });

    // Get John's details
    const johnResponse = await request(app)
      .get('/api/users/123123')
      .expect(200);

    expect(johnResponse.body.total).toBe(100);

    // Get Jane's details
    const janeResponse = await request(app)
      .get('/api/users/456456')
      .expect(200);

    expect(janeResponse.body.total).toBe(200);
  });

  // Test response property names match requirements
  test('should return properties with correct names', async () => {
    await User.create({
      id: 123123,
      first_name: 'mosh',
      last_name: 'israeli',
      birthday: new Date('1990-01-01')
    });

    const response = await request(app)
      .get('/api/users/123123')
      .expect(200);

    // Verify exact property names as per requirements
    expect(response.body).toHaveProperty('first_name');
    expect(response.body).toHaveProperty('last_name');
    expect(response.body).toHaveProperty('id');
    expect(response.body).toHaveProperty('total');

    // Should not have any other properties
    expect(Object.keys(response.body)).toEqual(['first_name', 'last_name', 'id', 'total']);
  });
});

describe('GET /api/users - Get All Users', () => {
  // Test getting all users when collection is empty
  test('should return empty array when no users exist', async () => {
    const response = await request(app)
      .get('/api/users')
      .expect(200);

    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body).toHaveLength(0);
  });

  // Test getting all users
  test('should return all users', async () => {
    // Create multiple users
    await User.create({
      id: 123123,
      first_name: 'John',
      last_name: 'Doe',
      birthday: new Date('1990-01-01')
    });

    await User.create({
      id: 456456,
      first_name: 'Jane',
      last_name: 'Smith',
      birthday: new Date('1992-05-15')
    });

    await User.create({
      id: 789789,
      first_name: 'Bob',
      last_name: 'Johnson',
      birthday: new Date('1988-08-20')
    });

    const response = await request(app)
      .get('/api/users')
      .expect(200);

    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body).toHaveLength(3);

    // Verify all users are returned with correct properties
    response.body.forEach(user => {
      expect(user).toHaveProperty('_id');
      expect(user).toHaveProperty('id');
      expect(user).toHaveProperty('first_name');
      expect(user).toHaveProperty('last_name');
      expect(user).toHaveProperty('birthday');
    });
  });

  // Test that property names match users collection schema
  test('should return users with property names matching schema', async () => {
    await User.create({
      id: 123123,
      first_name: 'John',
      last_name: 'Doe',
      birthday: new Date('1990-01-01')
    });

    const response = await request(app)
      .get('/api/users')
      .expect(200);

    const user = response.body[0];
    expect(user).toHaveProperty('id');
    expect(user).toHaveProperty('first_name');
    expect(user).toHaveProperty('last_name');
    expect(user).toHaveProperty('birthday');
  });

  // Test getting single user in list
  test('should return array with one user when only one exists', async () => {
    await User.create({
      id: 123123,
      first_name: 'mosh',
      last_name: 'israeli',
      birthday: new Date('1990-01-01')
    });

    const response = await request(app)
      .get('/api/users')
      .expect(200);

    expect(response.body).toHaveLength(1);
    expect(response.body[0].id).toBe(123123);
    expect(response.body[0].first_name).toBe('mosh');
    expect(response.body[0].last_name).toBe('israeli');
  });
});
