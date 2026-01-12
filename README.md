# Cost Manager Backend

A RESTful web service backend for managing personal expenses with MongoDB, built using a microservices architecture.

## Technologies

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB Atlas** - Cloud database (Mongoose ODM)
- **Pino** - Logging library with MongoDB transport
- **dotenv** - Environment variable management

## Architecture

The system consists of 4 independent microservices:

1. **Logs Service** (Port 3001) - Handles log retrieval
2. **Users Service** (Port 3002) - Manages users and calculates totals
3. **Costs Service** (Port 3003) - Manages costs and generates reports
4. **Admin Service** (Port 3004) - Provides team information

Each service follows a clean separation of concerns pattern with routes, controllers, and shared models.

## Prerequisites

- Node.js (v14 or higher)
- MongoDB Atlas account
- npm or yarn

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd cost-manager-backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the root directory (see Configuration below)

4. Ensure MongoDB Atlas is set up and accessible

## Configuration

Create a `.env` file in the project root with the following variables:

```env
# MongoDB Atlas connection string
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/cost-manager?retryWrites=true&w=majority

# Service ports
LOGS_PORT=3001
USERS_PORT=3002
COSTS_PORT=3003
ADMIN_PORT=3004
```

Replace the MongoDB URI with your actual MongoDB Atlas connection string.

## Project Structure

```
cost-manager-backend/
├── services/                    # Microservices
│   ├── logs-service/
│   │   ├── index.js            # Server setup
│   │   ├── routes/             # Route definitions
│   │   └── controllers/        # Business logic
│   ├── users-service/
│   │   ├── index.js
│   │   ├── routes/
│   │   └── controllers/
│   ├── costs-service/
│   │   ├── index.js
│   │   ├── routes/
│   │   ├── controllers/
│   │   └── utils/              # Service-specific utilities
│   └── admin-service/
│       ├── index.js
│       ├── routes/
│       └── controllers/
├── shared/                      # Shared resources
│   ├── config/
│   │   └── db.js               # Database connection
│   ├── models/                 # Mongoose models
│   │   ├── Users.js
│   │   ├── Costs.js
│   │   ├── Logs.js
│   │   └── Reports.js
│   ├── middleware/
│   │   └── requestLogger.js    # Logging middleware
│   └── utils/
│       └── logger.js           # Pino configuration
├── .env                         # Environment variables
└── package.json
```

## Running the Services

### Start Individual Services

```bash
# Start Logs Service (Port 3001)
npm run start:logs

# Start Users Service (Port 3002)
npm run start:users

# Start Costs Service (Port 3003)
npm run start:costs

# Start Admin Service (Port 3004)
npm run start:admin
```

### Run All Services

Open 4 terminal windows and run each service in a separate terminal, or use a process manager like PM2.

## API Endpoints

### Logs Service (Port 3001)

#### GET /api/logs
Retrieve all log entries from the database.

**Response:**
```json
[
  {
    "_id": "...",
    "level": "30",
    "time": "2026-01-09T14:08:21.597Z",
    "method": "GET",
    "path": "/api/about",
    "msg": "HTTP Request received"
  }
]
```

---

### Users Service (Port 3002)

#### POST /api/add
Create a new user.

**Request Body:**
```json
{
  "id": 123123,
  "first_name": "John",
  "last_name": "Doe",
  "birthday": "1990-01-01"
}
```

**Response:**
```json
{
  "id": 123123,
  "first_name": "John",
  "last_name": "Doe",
  "birthday": "1990-01-01T00:00:00.000Z",
  "_id": "...",
  "__v": 0
}
```

#### GET /api/users
Get all users.

**Response:**
```json
[
  {
    "_id": "...",
    "id": 123123,
    "first_name": "John",
    "last_name": "Doe",
    "birthday": "1990-01-01T00:00:00.000Z",
    "__v": 0
  }
]
```

#### GET /api/users/:id
Get specific user with total costs.

**Response:**
```json
{
  "first_name": "John",
  "last_name": "Doe",
  "id": 123123,
  "total": 220.75
}
```

---

### Costs Service (Port 3003)

#### POST /api/add
Add a new cost item.

**Request Body:**
```json
{
  "description": "Lunch at restaurant",
  "category": "food",
  "userid": 123123,
  "sum": 45.5,
  "year": 2026,
  "month": 1,
  "day": 9
}
```

Note: `year`, `month`, and `day` are optional. If not provided, current date is used.

**Valid Categories:** `food`, `health`, `housing`, `sports`, `education`

**Response:**
```json
{
  "description": "Lunch at restaurant",
  "category": "food",
  "userid": 123123,
  "sum": 45.5,
  "year": 2026,
  "month": 1,
  "day": 9,
  "_id": "...",
  "__v": 0
}
```

#### GET /api/report
Get monthly cost report grouped by category.

**Query Parameters:**
- `id` - User ID
- `year` - Year (e.g., 2026)
- `month` - Month (1-12)

**Example:** `/api/report?id=123123&year=2026&month=1`

**Response:**
```json
{
  "userid": 123123,
  "year": 2026,
  "month": 1,
  "costs": [
    {
      "food": [
        { "sum": 45.5, "description": "Lunch", "day": 9 }
      ]
    },
    {
      "health": []
    },
    {
      "housing": []
    },
    {
      "sports": [
        { "sum": 100, "description": "Gym membership", "day": 9 }
      ]
    },
    {
      "education": [
        { "sum": 75.25, "description": "Textbook", "day": 9 }
      ]
    }
  ]
}
```

---

### Admin Service (Port 3004)

#### GET /api/about
Get developer team information.

**Response:**
```json
[
  {
    "first_name": "Roman",
    "last_name": "Doe"
  }
]
```

---

## Example Usage with curl

### Create a User
```bash
curl -X POST http://localhost:3002/api/add \
  -H "Content-Type: application/json" \
  -d '{
    "id": 123123,
    "first_name": "John",
    "last_name": "Doe",
    "birthday": "1990-01-01"
  }'
```

### Add a Cost
```bash
curl -X POST http://localhost:3003/api/add \
  -H "Content-Type: application/json" \
  -d '{
    "description": "Groceries",
    "category": "food",
    "userid": 123123,
    "sum": 85.50
  }'
```

### Get Monthly Report
```bash
curl "http://localhost:3003/api/report?id=123123&year=2026&month=1"
```

### Get User with Total
```bash
curl http://localhost:3002/api/users/123123
```

### Get All Logs
```bash
curl http://localhost:3001/api/logs
```

### Get Team Info
```bash
curl http://localhost:3004/api/about
```

---

## Error Handling

All errors follow a standard format:

```json
{
  "id": "ERROR_CODE",
  "message": "Human-readable error description"
}
```

### Common Error Codes

- `VALIDATION_ERROR` - Missing or invalid input data
- `USER_NOT_FOUND` - User ID does not exist
- `DUPLICATE_USER` - User ID already exists
- `COST_CREATE_ERROR` - Failed to create cost
- `REPORT_ERROR` - Failed to generate report

---

## Features

### Computed Design Pattern

The monthly report endpoint implements a caching mechanism for performance optimization:

- **Past Months**: When a report is requested for a month that has already ended, the report is calculated once and stored in the Reports collection. Subsequent requests for the same past month are served from the cache.

- **Current/Future Months**: Reports are calculated fresh each time since new costs may still be added.

This pattern is safe because the server does not allow adding costs with past dates, ensuring cached reports remain accurate.

### Logging

Every HTTP request is automatically logged to MongoDB using Pino with the following information:
- Request method
- Request path
- Request body
- Timestamp
- Log level

Logs can be retrieved via the Logs Service endpoint.

### Input Validation

All endpoints include comprehensive input validation:
- Required field checks
- Data type validation
- Category validation (for costs)
- User existence validation (before adding costs)
- Date validation (prevents past dates)

---

## Database Schema

### Users Collection
```javascript
{
  _id: ObjectId,           // MongoDB auto-generated
  id: Number,              // Logical user ID (unique)
  first_name: String,      // User's first name
  last_name: String,       // User's last name
  birthday: Date           // User's date of birth
}
```

### Costs Collection
```javascript
{
  _id: ObjectId,
  description: String,     // Cost description
  category: String,        // food, health, housing, sports, education
  userid: Number,          // References Users.id
  sum: Number,             // Cost amount
  year: Number,            // Year of cost
  month: Number,           // Month (1-12)
  day: Number              // Day of month
}
```

### Reports Collection (Computed Pattern)
```javascript
{
  _id: ObjectId,
  userid: Number,          // User ID
  year: Number,            // Report year
  month: Number,           // Report month
  costs: Array,            // Grouped cost data
  computedAt: Date         // Timestamp when cached
}
```

### Logs Collection
```javascript
{
  _id: ObjectId,
  level: String,           // Log level
  time: Date,              // Timestamp
  message: String,         // Log message
  method: String,          // HTTP method
  path: String,            // Request path
  body: Object             // Request body
}
```

---

## Testing

### Manual Testing

Use curl or Postman to test the endpoints. Example test flow:

1. Create a user (POST /api/add to users service)
2. Add costs (POST /api/add to costs service)
3. Get monthly report (GET /api/report)
4. Check user total (GET /api/users/:id)
5. View logs (GET /api/logs)

### Testing Computed Pattern

To test the caching mechanism:

1. Add costs for a past month (direct database insertion)
2. Request report for that month (first time - should calculate and cache)
3. Request same report again (should serve from cache instantly)

---

## Development

### Coding Standards

- Use `const` and `let` only (no `var`)
- Use strict equality operators (`===`, `!==`)
- Follow camelCase naming for variables and functions
- Add comments every 7-8 lines maximum
- Model files and variables should start with capital letters

### Adding New Endpoints

1. Create controller function in appropriate service
2. Define route in routes file
3. Import and mount in service index.js
4. Test with curl or Postman
5. Update this README with documentation

---

## License

ISC

---

## Development Team

Update the team information in `services/admin-service/controllers/admin.controller.js` to reflect your development team.
