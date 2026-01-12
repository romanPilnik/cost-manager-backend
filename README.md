# Cost Manager Backend

RESTful web service for managing personal expenses with MongoDB, built using microservices architecture.

## Technologies

- **Node.js** & **Express.js** - Server framework
- **MongoDB Atlas** - Cloud database (Mongoose ODM)
- **Docker** - Containerization and deployment
- **Pino** - Logging with MongoDB transport
- **Jest** - Unit testing (49 comprehensive tests)

## Architecture

Four independent microservices running in separate Docker containers:

1. **Logs Service** (Port 3001) - Log retrieval
2. **Users Service** (Port 3002) - User management and totals
3. **Costs Service** (Port 3003) - Cost management and reports
4. **Admin Service** (Port 3004) - Team information

## Quick Start

### With Docker (Recommended)

```bash
# Start all services
docker-compose up

# Stop all services
docker-compose down
```

All 4 services will be available at:
- http://localhost:3001/api/logs
- http://localhost:3002/api/users
- http://localhost:3003/api/report
- http://localhost:3004/api/about

### Without Docker

```bash
npm install
npm run start:logs    # Terminal 1
npm run start:users   # Terminal 2
npm run start:costs   # Terminal 3
npm run start:admin   # Terminal 4
```

## Configuration

Create `.env` file:

```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/
LOGS_PORT=3001
USERS_PORT=3002
COSTS_PORT=3003
ADMIN_PORT=3004
```

## API Endpoints

### Logs Service (3001)
- `GET /api/logs` - Retrieve all logs

### Users Service (3002)
- `POST /api/add` - Create new user
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user with total costs

### Costs Service (3003)
- `POST /api/add` - Add new cost item
- `GET /api/report?id=:id&year=:year&month=:month` - Get monthly report

### Admin Service (3004)
- `GET /api/about` - Get developer team info

## Example Usage

```bash
# Add user
curl -X POST http://localhost:3002/api/add \
  -H "Content-Type: application/json" \
  -d '{"id": 123123, "first_name": "John", "last_name": "Doe", "birthday": "1990-01-01"}'

# Add cost
curl -X POST http://localhost:3003/api/add \
  -H "Content-Type: application/json" \
  -d '{"description": "Groceries", "category": "food", "userid": 123123, "sum": 85.50}'

# Get monthly report
curl "http://localhost:3003/api/report?id=123123&year=2026&month=1"

# Get user total
curl http://localhost:3002/api/users/123123
```

## Features

### Computed Design Pattern
Reports for past months are cached in the Reports collection. Subsequent requests serve from cache for improved performance.

### Automatic Logging
Every HTTP request is logged to MongoDB with method, path, body, and timestamp using Pino.

### Comprehensive Validation
- Required field validation
- Data type validation
- Category validation (food, health, housing, sports, education)
- User existence checks
- Past date prevention

### Error Handling
All errors follow standard format:
```json
{
  "id": "ERROR_CODE",
  "message": "Description"
}
```

## Testing

```bash
# Run all tests (49 tests)
npm test

# Run with coverage
npm run test:coverage

# Test specific service
npm run test:costs
npm run test:users
npm run test:admin
npm run test:logs
```

## Database Schema

**Users**: `{id, first_name, last_name, birthday}`
**Costs**: `{description, category, userid, sum, year, month, day}`
**Reports**: `{userid, year, month, costs, computedAt}` (cached)
**Logs**: `{level, time, message, method, path, body}`

## Deployment

Deployed on Render.com with Docker:
- Each service runs in separate container
- Environment variables configured per service
- Automatic deployment from GitHub

## Project Structure

```
├── services/
│   ├── logs-service/
│   ├── users-service/
│   ├── costs-service/
│   └── admin-service/
├── shared/
│   ├── models/          # Mongoose schemas
│   ├── config/          # Database connection
│   ├── middleware/      # Request logger
│   └── utils/           # Pino logger
├── Dockerfile
├── docker-compose.yml
└── package.json
```

## License

ISC
