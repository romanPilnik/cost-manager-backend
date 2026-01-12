# Unit Testing Documentation

## Overview
This project includes comprehensive unit tests for all RESTful API endpoints using Jest and Supertest. The tests cover all four microservices: costs-service, users-service, admin-service, and logs-service.

## Test Framework
- **Jest**: JavaScript testing framework
- **Supertest**: HTTP assertion library for testing Express applications
- **MongoDB Memory Server**: In-memory MongoDB for isolated testing

## Test Structure

### Directory Layout
```
services/
├── costs-service/
│   └── __tests__/
│       └── costs.test.js
├── users-service/
│   └── __tests__/
│       └── users.test.js
├── admin-service/
│   └── __tests__/
│       └── admin.test.js
└── logs-service/
    └── __tests__/
        └── logs.test.js
```

## Test Coverage

### Costs Service (14 tests)
**POST /api/add - Add Cost Item**
- ✓ Create new cost item successfully
- ✓ Create cost item with provided date
- ✓ Validate required fields
- ✓ Validate category values
- ✓ Verify user exists before adding cost
- ✓ Reject past dates
- ✓ Accept all valid categories (food, health, housing, sports, education)

**GET /api/report - Get Monthly Report**
- ✓ Generate monthly report for existing user
- ✓ Return empty categories when no costs exist
- ✓ Validate query parameters
- ✓ Validate month range (1-12)
- ✓ Check user exists
- ✓ Test Computed Design Pattern (cache past month reports)
- ✓ Group multiple costs by category

### Users Service (15 tests)
**POST /api/add - Add User**
- ✓ Create new user successfully
- ✓ Validate required fields
- ✓ Prevent duplicate user IDs
- ✓ Validate all fields properly formatted
- ✓ Validate ID is a number

**GET /api/users/:id - Get User Details**
- ✓ Return user details with zero total costs
- ✓ Calculate total costs correctly
- ✓ Return 404 for non-existent user
- ✓ Validate user ID format
- ✓ Only count costs for specified user
- ✓ Return correct property names (first_name, last_name, id, total)

**GET /api/users - Get All Users**
- ✓ Return empty array when no users exist
- ✓ Return all users
- ✓ Property names match schema
- ✓ Return single user in array

### Admin Service (8 tests)
**GET /api/about - Get Developer Team Information**
- ✓ Return developer team information
- ✓ Return only first_name and last_name properties
- ✓ Property names match users collection
- ✓ Return names as strings
- ✓ Return JSON response
- ✓ Return consistent data on multiple requests
- ✓ Exclude unnecessary properties (id, birthday, etc.)
- ✓ Return array of team member objects

### Logs Service (12 tests)
**GET /api/logs - Get All Logs**
- ✓ Return empty array when no logs exist
- ✓ Return all logs from database
- ✓ Property names match schema
- ✓ Return logs with various log levels
- ✓ Include req and res information when present
- ✓ Return properly formatted timestamps
- ✓ Return JSON response
- ✓ Return logs in chronological order
- ✓ Handle logs without optional fields
- ✓ Return single log in array
- ✓ Return all documents from collection
- ✓ Preserve log message content

## Running Tests

### Run All Tests
```bash
npm test
```

### Run Tests with Coverage
```bash
npm run test:coverage
```

### Run Tests in Watch Mode
```bash
npm run test:watch
```

### Run Tests for Specific Service
```bash
npm run test:costs      # Costs service only
npm run test:users      # Users service only
npm run test:admin      # Admin service only
npm run test:logs       # Logs service only
```

## Test Results Summary
- **Total Test Suites**: 4
- **Total Tests**: 49
- **Status**: All Passing ✓

## Key Testing Features

### 1. Isolated Test Environment
- Each test suite uses MongoDB Memory Server for isolated in-memory database
- Tests do not affect production or development databases
- Clean database state before each test

### 2. Comprehensive Coverage
- Tests cover both success and error scenarios
- Validation of all required fields
- Edge cases and boundary conditions
- Error message format verification

### 3. Computed Design Pattern Testing
- Verifies report caching for past months
- Ensures cached reports are retrieved correctly
- Tests report generation for current/future months

### 4. RESTful API Compliance
- HTTP status codes validation
- JSON response format verification
- Property name consistency with database schema
- Query parameter and URL parameter handling

## Configuration Files

### jest.config.js
Main Jest configuration file with:
- Test environment settings
- Coverage thresholds
- Test timeout settings
- File matching patterns

### jest.setup.js
Global test setup with:
- Environment variable configuration
- Test timeout settings
- dotenv initialization

## Best Practices Followed

1. **Arrange-Act-Assert Pattern**: Tests follow clear structure
2. **Descriptive Test Names**: Clear description of what is being tested
3. **Isolated Tests**: Each test is independent and doesn't rely on others
4. **Cleanup**: Proper cleanup after each test
5. **Mock Data**: Realistic test data that matches requirements
6. **Error Testing**: Both success and failure paths tested

## Notes

- Tests use in-memory MongoDB, so no database setup required
- All tests can be run locally without external dependencies
- Tests automatically create and tear down test databases
- Console warnings about `--localstorage-file` can be ignored (mongodb-memory-server)

## Future Enhancements

Potential improvements for testing:
- Integration tests across multiple services
- Performance/load testing
- API contract testing
- End-to-end testing with test client
