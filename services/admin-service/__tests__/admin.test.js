const request = require('supertest');
const express = require('express');
const adminRoutes = require('../routes/admin.routes');

// Create Express app for testing
const app = express();
app.use(express.json());
app.use('/api', adminRoutes);

describe('GET /api/about - Get Developer Team Information', () => {
  // Test successful retrieval of team information
  test('should return developer team information', async () => {
    const response = await request(app)
      .get('/api/about')
      .expect(200);

    // Verify response is an array
    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body.length).toBeGreaterThan(0);
  });

  // Test that response contains only first_name and last_name
  test('should return only first_name and last_name properties', async () => {
    const response = await request(app)
      .get('/api/about')
      .expect(200);

    // Check each team member has only first_name and last_name
    response.body.forEach(member => {
      const keys = Object.keys(member);
      expect(keys).toContain('first_name');
      expect(keys).toContain('last_name');

      // Should not include any other properties (like id, birthday, etc.)
      expect(keys).toHaveLength(2);
    });
  });

  // Test property names match users collection schema
  test('should use property names matching users collection', async () => {
    const response = await request(app)
      .get('/api/about')
      .expect(200);

    const member = response.body[0];

    // Property names should be first_name and last_name (with underscore)
    expect(member).toHaveProperty('first_name');
    expect(member).toHaveProperty('last_name');

    // Should not use camelCase or other naming conventions
    expect(member).not.toHaveProperty('firstName');
    expect(member).not.toHaveProperty('lastName');
  });

  // Test that values are strings
  test('should return names as string values', async () => {
    const response = await request(app)
      .get('/api/about')
      .expect(200);

    response.body.forEach(member => {
      expect(typeof member.first_name).toBe('string');
      expect(typeof member.last_name).toBe('string');
      expect(member.first_name.length).toBeGreaterThan(0);
      expect(member.last_name.length).toBeGreaterThan(0);
    });
  });

  // Test response format is JSON
  test('should return JSON response', async () => {
    const response = await request(app)
      .get('/api/about')
      .expect(200)
      .expect('Content-Type', /json/);
  });

  // Test that endpoint returns consistent data
  test('should return consistent data on multiple requests', async () => {
    const response1 = await request(app)
      .get('/api/about')
      .expect(200);

    const response2 = await request(app)
      .get('/api/about')
      .expect(200);

    // Both responses should be identical
    expect(response1.body).toEqual(response2.body);
  });

  // Test that no additional data is included
  test('should not include id, birthday, or other user properties', async () => {
    const response = await request(app)
      .get('/api/about')
      .expect(200);

    response.body.forEach(member => {
      expect(member).not.toHaveProperty('id');
      expect(member).not.toHaveProperty('_id');
      expect(member).not.toHaveProperty('birthday');
      expect(member).not.toHaveProperty('email');
      expect(member).not.toHaveProperty('password');
    });
  });

  // Test array structure
  test('should return an array of team member objects', async () => {
    const response = await request(app)
      .get('/api/about')
      .expect(200);

    expect(Array.isArray(response.body)).toBe(true);

    response.body.forEach(member => {
      expect(typeof member).toBe('object');
      expect(member).not.toBeNull();
    });
  });
});
