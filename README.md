# 💰 Finance Dashboard Backend

A production-ready **Finance Data Processing and Access Control System** built with Node.js, Express, MongoDB, and JWT authentication. Features a robust RBAC (Role-Based Access Control) system, clean architecture, advanced dashboard analytics, and full API documentation.

---

## 📋 Table of Contents

- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Setup Instructions](#setup-instructions)
- [Environment Variables](#environment-variables)
- [API Endpoints](#api-endpoints)
- [Role Permissions](#role-permissions)
- [Architecture Decisions](#architecture-decisions)

---

## 🛠 Tech Stack

| Layer        | Technology                        |
|--------------|-----------------------------------|
| Runtime      | Node.js (LTS)                     |
| Framework    | Express.js 4.x                    |
| Database     | MongoDB + Mongoose 8.x            |
| Auth         | JWT (jsonwebtoken)                |
| Validation   | Joi                               |
| Password     | bcryptjs                          |
| Logging      | Winston + Morgan                  |
| Rate Limit   | express-rate-limit                |
| Security     | Helmet                            |
| API Docs     | Swagger (swagger-jsdoc + swagger-ui-express) |

---

## 📁 Project Structure

```
backend/
├── src/
│   ├── config/
│   │   ├── database.js        # MongoDB connection
│   │   └── swagger.js         # Swagger/OpenAPI config
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── recordController.js
│   │   └── dashboardController.js
│   ├── middlewares/
│   │   ├── auth.js            # JWT verification
│   │   ├── rbac.js            # Role-based access control
│   │   ├── validate.js        # Joi validation middleware
│   │   └── errorHandler.js    # Global error handler
│   ├── models/
│   │   ├── User.js
│   │   └── Record.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── recordRoutes.js
│   │   └── dashboardRoutes.js
│   ├── services/
│   │   ├── authService.js
│   │   ├── userService.js
│   │   ├── recordService.js
│   │   └── dashboardService.js
│   ├── utils/
│   │   ├── AppError.js        # Custom error class
│   │   ├── apiResponse.js     # Standardized responses
│   │   ├── catchAsync.js      # Async error wrapper
│   │   └── logger.js          # Winston logger
│   ├── validations/
│   │   ├── authValidation.js
│   │   ├── userValidation.js
│   │   └── recordValidation.js
│   └── app.js                 # Express app setup
├── .env.example
├── .env
├── package.json
├── server.js
└── README.md
```

---

## 🚀 Setup Instructions

### Prerequisites

- Node.js >= 18.0.0
- MongoDB (local or Atlas)
- npm

### Installation

```bash
# 1. Clone / extract the project
cd backend

# 2. Install dependencies
npm install

# 3. Configure environment
cp .env.example .env
# Edit .env with your values (see below)

# 4. Start development server
npm run dev

# 5. Production start
npm start
```

### Verify It's Running

```
GET http://localhost:5000/health
→ { "success": true, "message": "Finance Dashboard API is running" }

API Docs: http://localhost:5000/api-docs
```

---

## ⚙️ Environment Variables

| Variable               | Description                         | Default                                    |
|------------------------|-------------------------------------|--------------------------------------------|
| `PORT`                 | Server port                         | `5000`                                     |
| `NODE_ENV`             | Environment (development/production)| `development`                              |
| `MONGO_URI`            | MongoDB connection string           | `mongodb://localhost:27017/finance_dashboard` |
| `JWT_SECRET`           | Secret key for signing JWTs         | *(required)*                               |
| `JWT_EXPIRES_IN`       | JWT token lifespan                  | `7d`                                       |
| `RATE_LIMIT_WINDOW_MS` | Rate limit time window (ms)         | `900000` (15 min)                          |
| `RATE_LIMIT_MAX`       | Max requests per window per IP      | `100`                                      |
| `ALLOWED_ORIGINS`      | CORS allowed origins (comma-sep)    | `http://localhost:3000`                    |

---

## 📡 API Endpoints

### Authentication — `/api/v1/auth`

| Method | Endpoint          | Description              | Auth Required |
|--------|-------------------|--------------------------|---------------|
| POST   | `/register`       | Register a new user      | No            |
| POST   | `/login`          | Login and receive JWT    | No            |
| GET    | `/profile`        | Get current user profile | Yes           |

### Users — `/api/v1/users` *(Admin only)*

| Method | Endpoint              | Description                   |
|--------|-----------------------|-------------------------------|
| GET    | `/`                   | List all users (paginated)    |
| GET    | `/:id`                | Get a user by ID              |
| PATCH  | `/:id`                | Update user name/role/status  |
| PATCH  | `/:id/role`           | Assign a role to a user       |
| PATCH  | `/:id/toggle-status`  | Activate / deactivate user    |
| DELETE | `/:id`                | Delete a user                 |

### Financial Records — `/api/v1/records`

| Method | Endpoint  | Description                               | Roles              |
|--------|-----------|-------------------------------------------|--------------------|
| GET    | `/`       | List records (filters + pagination)       | All authenticated  |
| GET    | `/:id`    | Get a single record                       | All authenticated  |
| POST   | `/`       | Create a new financial record             | Analyst, Admin     |
| PATCH  | `/:id`    | Update a record                           | Analyst (own), Admin |
| DELETE | `/:id`    | Delete a record (soft delete)             | Admin only         |

**Query Filters for GET /records:**
- `type` — `income` or `expense`
- `category` — partial match
- `startDate` / `endDate` — ISO date strings
- `search` — searches note and category
- `page`, `limit` — pagination
- `sort` — `date`, `-date`, `amount`, `-amount`

### Dashboard — `/api/v1/dashboard` *(Analyst + Admin)*

| Method | Endpoint      | Description                                |
|--------|---------------|--------------------------------------------|
| GET    | `/summary`    | Total income, expense, net balance, counts |
| GET    | `/categories` | Totals grouped by category and type        |
| GET    | `/recent`     | Last N transactions (default: 5)           |
| GET    | `/monthly`    | Monthly income vs expense breakdown        |
| GET    | `/trend`      | Trend for last N months (default: 6)       |

---

## 🔐 Role Permissions

| Action                       | Viewer | Analyst | Admin |
|------------------------------|:------:|:-------:|:-----:|
| View financial records       | ✅     | ✅      | ✅    |
| Create financial records     | ❌     | ✅      | ✅    |
| Update own financial records | ❌     | ✅      | ✅    |
| Update any financial record  | ❌     | ❌      | ✅    |
| Delete financial records     | ❌     | ❌      | ✅    |
| View dashboard analytics     | ❌     | ✅      | ✅    |
| View user list               | ❌     | ❌      | ✅    |
| Create / manage users        | ❌     | ❌      | ✅    |
| Assign roles                 | ❌     | ❌      | ✅    |
| Activate / deactivate users  | ❌     | ❌      | ✅    |

---

## 🏗️ Architecture Decisions

### Clean Layered Architecture
- **Routes** → define endpoints and apply middleware
- **Controllers** → handle HTTP req/res, delegate to services
- **Services** → contain all business logic
- **Models** → data schema definitions

### Security
- Passwords hashed with bcryptjs (cost factor 12)
- JWT tokens verified on every protected route
- Helmet sets secure HTTP headers
- Rate limiting prevents brute-force attacks
- Input validation with Joi strips unknown fields

### Error Handling
- `AppError` class for operational errors with status codes
- `catchAsync` wraps all async handlers — no try/catch boilerplate
- Global error handler middleware handles all Mongoose, JWT, and app errors
- Different error responses for development (full stack) vs production (clean messages)

### Data Integrity
- Soft deletes on records (isDeleted flag) — data is never permanently lost
- Mongoose pre-query middleware automatically excludes deleted records
- Compound indexes on Record for fast dashboard aggregation queries

---

## 📚 API Documentation

Interactive Swagger UI is available at:

```
http://localhost:5000/api-docs
```

All endpoints are documented with request/response schemas.

---

## 📝 License

MIT
