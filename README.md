# Bidz Backend API

A comprehensive Node.js/Express backend API with JWT authentication, user management, and profile management using MongoDB.

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [Project Structure](#project-structure)
- [API Documentation](#api-documentation)
- [API Endpoints](#api-endpoints)
- [Authentication](#authentication)
- [Running the Application](#running-the-application)

## Features

- **User Authentication**
  - User registration with email validation
  - JWT-based login/logout
  - Password hashing with Bcrypt
  - Refresh token management

- **User Management**
  - Get all users with advanced filtering (status, role)
  - Search users by name or email
  - Pagination support
  - Admin-only user deletion
  - Admin ability to disable/enable users
  - Self-delete account with email and password verification

- **Profile Management**
  - Create user profiles
  - Update profile information
  - Delete profiles
  - Comprehensive profile fields (address, social links, bio, etc.)

- **Validation**
  - Request validation using Joi
  - Input sanitization
  - Error handling

- **Documentation**
  - Swagger/OpenAPI documentation
  - Interactive API explorer

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (JSON Web Tokens)
- **Password**: Bcrypt
- **Validation**: Joi
- **API Documentation**: Swagger/OpenAPI

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

## Installation

1. **Clone the repository**
   ```bash
   cd Backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```

4. **Configure MongoDB and other settings in `.env`**

## Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
# MongoDB Configuration
MONGO_URI=mongodb://localhost:27017/bidz-db

# Server Configuration
PORT=5000
NODE_ENV=development

# JWT Configuration
JWT_SECRET=your_jwt_secret_key_change_this_in_production
JWT_EXPIRE=7d
JWT_REFRESH_SECRET=your_jwt_refresh_secret_key
JWT_REFRESH_EXPIRE=30d

# Email Configuration (for account deletion verification)
EMAIL_SERVICE=gmail
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_password
FROM_EMAIL=noreply@bidz.com

# Bcrypt
BCRYPT_SALT_ROUNDS=10
```

## Project Structure

```
Backend/
├── src/
│   ├── config/
│   │   ├── database.js       # MongoDB connection
│   │   └── swagger.js        # Swagger configuration
│   ├── middleware/
│   │   ├── auth.js          # Authentication middleware
│   │   ├── validation.js    # Validation middleware
│   │   └── errorHandler.js  # Error handling middleware
│   ├── models/
│   │   ├── User.js          # User schema
│   │   └── Profile.js       # Profile schema
│   ├── controllers/
│   │   ├── authController.js     # Auth logic
│   │   ├── userController.js     # User management logic
│   │   └── profileController.js  # Profile logic
│   ├── routes/
│   │   ├── authRoutes.js    # Auth endpoints
│   │   ├── userRoutes.js    # User endpoints
│   │   └── profileRoutes.js # Profile endpoints
│   ├── validators/
│   │   └── schemas.js       # Joi validation schemas
│   ├── utils/
│   │   └── jwt.js           # JWT utilities
│   └── server.js            # Main server file
├── docs/                    # API documentation
├── package.json
└── .env.example
```

## API Documentation

Once the server is running, access the interactive Swagger documentation at:

```
http://localhost:5000/api-docs
```

## API Endpoints

### Authentication

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | Register new user | No |
| POST | `/api/auth/login` | Login user | No |
| POST | `/api/auth/logout` | Logout user | Yes |
| POST | `/api/auth/create-admin` | Create admin account | Yes (Admin only) |

### Users

| Method | Endpoint | Description | Auth Required | Role Required |
|--------|----------|-------------|---------------|---------------|
| GET | `/api/users` | Get all users with filters (active/inactive) | Yes | - |
| DELETE | `/api/users/:userId` | Delete user (moves to DeletedUsers) | Yes | Admin |
| PATCH | `/api/users/:userId/disable` | Disable user (set isActive=false) | Yes | Admin |
| PATCH | `/api/users/:userId/enable` | Enable user (set isActive=true) | Yes | Admin |
| DELETE | `/api/users/account/delete` | Delete own account (moves to DeletedUsers) | Yes | - |
| GET | `/api/users/deleted` | Get all deleted users | Yes | Admin |

### Profiles

| Method | Endpoint | Description | Auth Required | Role Required |
|--------|----------|-------------|---------------|---------------|
| POST | `/api/profiles` | Create profile | Yes | - |
| GET | `/api/profiles/me` | Get own profile | Yes | - |
| PATCH | `/api/profiles` | Update own profile | Yes | - |
| DELETE | `/api/profiles` | Delete own profile | Yes | - |
| GET | `/api/profiles/:userId` | Get user profile | Yes | Admin |

## Authentication

### Bearer Token

All authenticated requests must include the JWT token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

### Token Response Format

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "_id": "user_id",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user",
      "isActive": true,
      "isDisabled": false
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

## Running the Application

### Development Mode

```bash
npm run dev
```

This uses nodemon to automatically restart the server on file changes.

### Production Mode

```bash
npm start
```

## Request/Response Examples

### Register User

**Request:**
```bash
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "confirmPassword": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user",
      "isActive": true,
      "isDisabled": false
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### Login User

**Request:**
```bash
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

### Create Profile

**Request:**
```bash
POST http://localhost:5000/api/profiles
Authorization: Bearer <token>
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe",
  "bio": "Software Developer",
  "phone": "+1234567890",
  "address": {
    "street": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zip": "10001",
    "country": "USA"
  },
  "website": "https://johndoe.com",
  "socialLinks": {
    "twitter": "https://twitter.com/johndoe",
    "linkedin": "https://linkedin.com/in/johndoe"
  }
}
```

### Get All Users with Filters

**Request:**
```bash
GET http://localhost:5000/api/users?status=active&role=user&search=john&page=1&limit=10
Authorization: Bearer <token>
```

### Delete Own Account

**Request:**
```bash
DELETE http://localhost:5000/api/users/account/delete
Authorization: Bearer <token>
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

## Error Response Format

```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error message (in development)"
}
```

## Validation Errors

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "\"email\" must be a valid email"
    },
    {
      "field": "password",
      "message": "\"password\" length must be at least 6 characters long"
    }
  ]
}
```

## Security Considerations

1. **Password Hashing**: Passwords are hashed using Bcrypt with a salt round of 10
2. **JWT Secret**: Change the JWT_SECRET and JWT_REFRESH_SECRET in production
3. **CORS**: Configure CORS properly in production
4. **Environment Variables**: Never commit `.env` file to version control
5. **HTTPS**: Use HTTPS in production
6. **Rate Limiting**: Consider adding rate limiting in production

## License

ISC

## Support

For issues or questions, please contact support@bidz.com

# MongoDB Configuration
MONGO_URI=mongodb://localhost:27017/bidz-db

# Server Configuration
PORT=5000
NODE_ENV=development

# JWT Configuration
JWT_SECRET=bidz_jwt_secret_key_123456789_change_in_production
JWT_EXPIRE=7d
JWT_REFRESH_SECRET=bidz_jwt_refresh_secret_key_987654321_change_in_production
JWT_REFRESH_EXPIRE=30d

# Email Configuration (for account deletion verification)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SERVICE=gmail
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_password
EMAIL_FROM_NAME=Bidz Support
FROM_EMAIL=noreply@bidz.com
CONTACT_EMAIL=admin@bidz.com
# Bcrypt
BCRYPT_SALT_ROUNDS=10


# Razorpay Configuration (Subscription & Payments)
# Use dummy credentials below for testing - Update with real credentials from https://dashboard.razorpay.com
RAZORPAY_KEY_ID=rzp_test_SNr207dti1HgYn
RAZORPAY_KEY_SECRET=UxnWfnQxpPt0gx0xnHj0Ti2C

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:3000

# API Documentation
API_DOCS_ENABLED=true

# Subscription Settings
DEFAULT_TRIAL_DAYS=0
SUBSCRIPTION_CHECK_INTERVAL_HOURS=24
