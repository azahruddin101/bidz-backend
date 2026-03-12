# API Endpoints Reference

## Base URL
```
http://localhost:5000/api
```

## Authentication Endpoints

### 1. Register User
Register a new user account.

**Endpoint:** `POST /auth/register`

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "confirmPassword": "password123"
}
```

**Response (201):**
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
      "isDisabled": false,
      "createdAt": "2024-01-15T10:30:00Z",
      "updatedAt": "2024-01-15T10:30:00Z"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Responses:**
- `400`: Validation error
- `409`: Email already in use

---

### 2. Login User
Login with email and password.

**Endpoint:** `POST /auth/login`

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user",
      "isActive": true,
      "isDisabled": false,
      "lastLogin": "2024-01-15T10:35:00Z"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Responses:**
- `401`: Invalid credentials
- `403`: User account is disabled

---

### 3. Logout User
Logout and invalidate the current token.

**Endpoint:** `POST /auth/logout`

**Headers:**
```
Authorization: Bearer <accessToken>
```

**Response (200):**
```json
{
  "success": true,
  "message": "Logout successful"
}
```

**Error Responses:**
- `401`: Unauthorized / Invalid token

---

### 4. Create Admin (Admin Only)
Create a new admin account. Only existing admins can create other admin accounts.

**Endpoint:** `POST /auth/create-admin`

**Headers:**
```
Authorization: Bearer <accessToken>
Role: admin
```

**Request Body:**
```json
{
  "name": "New Admin",
  "email": "admin@example.com",
  "password": "password123",
  "confirmPassword": "password123"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Admin account created successfully",
  "data": {
    "user": {
      "_id": "507f1f77bcf86cd799439015",
      "name": "New Admin",
      "email": "admin@example.com",
      "role": "admin",
      "isActive": true,
      "isDisabled": false,
      "createdAt": "2024-01-15T10:30:00Z",
      "updatedAt": "2024-01-15T10:30:00Z"
    }
  }
}
```

**Error Responses:**
- `400`: Validation error
- `401`: Unauthorized / Invalid token
- `403`: Insufficient permissions (not an admin)
- `409`: Email already in use

---

## User Management Endpoints

### 1. Get All Users
Retrieve all users with advanced filtering and pagination.

**Endpoint:** `GET /users`

**Headers:**
```
Authorization: Bearer <accessToken>
```

**Query Parameters:**
- `status` (optional): `active` or `inactive`
- `role` (optional): `user` or `admin`
- `search` (optional): Search by name or email
- `page` (optional, default: 1): Page number
- `limit` (optional, default: 10): Items per page

**Example:**
```
GET /users?status=active&role=user&search=john&page=1&limit=10
```

**Response (200):**
```json
{
  "success": true,
  "message": "Users retrieved successfully",
  "data": {
    "users": [
      {
        "_id": "507f1f77bcf86cd799439011",
        "name": "John Doe",
        "email": "john@example.com",
        "role": "user",
        "isActive": true,
        "isDisabled": false,
        "lastLogin": "2024-01-15T10:35:00Z"
      }
    ],
    "pagination": {
      "total": 50,
      "page": 1,
      "limit": 10,
      "pages": 5
    }
  }
}
```

---

### 2. Delete User (Admin Only)
Delete a user account permanently and move it to the DeletedUsers collection to prevent email reregistration conflicts.

**Endpoint:** `DELETE /users/:userId`

**Headers:**
```
Authorization: Bearer <accessToken>
Role: admin
```

**URL Parameters:**
- `userId`: The ID of the user to delete

**Request Body:**
```json
{
  "reason": "Violating community guidelines"
}
```

**Request Body Fields:**
- `reason` (optional, max 500 chars): Reason for deleting the user account

**Response (200):**
```json
{
  "success": true,
  "message": "User deleted successfully"
}
```

**Error Responses:**
- `401`: Unauthorized
- `403`: Insufficient permissions
- `404`: User not found

---

### 3. Disable User (Admin Only)
Temporarily disable a user account by setting `isActive` to false. User cannot login when disabled.

**Endpoint:** `PATCH /users/:userId/disable`

**Headers:**
```
Authorization: Bearer <accessToken>
Role: admin
```

**Response (200):**
```json
{
  "success": true,
  "message": "User disabled successfully",
  "data": {
    "user": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com",
      "isActive": false
    }
  }
}
```

---

### 4. Enable User (Admin Only)
Re-enable a previously disabled user account by setting `isActive` to true.

**Endpoint:** `PATCH /users/:userId/enable`

**Headers:**
```
Authorization: Bearer <accessToken>
Role: admin
```

**Response (200):**
```json
{
  "success": true,
  "message": "User enabled successfully",
  "data": {
    "user": {
      "_id": "507f1f77bcf86cd799439011",
      "isDisabled": false
    }
  }
}
```

---

### 5. Delete Own Account
Delete your own account with email and password verification. The account is moved to the DeletedUsers collection.

**Endpoint:** `DELETE /users/account/delete`

**Headers:**
```
Authorization: Bearer <accessToken>
```

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123",
  "reason": "Using competitor service"
}
```

**Request Body Fields:**
- `email` (required): Your email address for verification
- `password` (required): Your password for verification
- `reason` (optional, max 500 chars): Reason for deleting your account

**Response (200):**
```json
{
  "success": true,
  "message": "Account deleted successfully"
}
```

**Error Responses:**
- `400`: Email does not match
- `401`: Invalid password

---

### 6. Get Deleted Users (Admin Only)
Retrieve all deleted user accounts with filtering and pagination.

**Endpoint:** `GET /users/deleted`

**Headers:**
```
Authorization: Bearer <accessToken>
Role: admin
```

**Query Parameters:**
- `search` (optional): Search by name or email
- `role` (optional): Filter by role (user/admin)
- `page` (optional, default: 1): Page number
- `limit` (optional, default: 10): Items per page

**Example:**
```
GET /users/deleted?search=john&role=user&page=1&limit=10
```

**Response (200):**
```json
{
  "success": true,
  "message": "Deleted users retrieved successfully",
  "data": {
    "deletedUsers": [
      {
        "_id": "507f1f77bcf86cd799439016",
        "originalUserId": "507f1f77bcf86cd799439011",
        "name": "John Doe",
        "email": "john@example.com",
        "role": "user",
        "deletedAt": "2024-01-15T10:40:00Z",
        "deletedBy": "self",
        "deletedByUserId": null,
        "reason": ""
      }
    ],
    "pagination": {
      "total": 5,
      "page": 1,
      "limit": 10,
      "pages": 1
    }
  }
}
```

**Error Responses:**
- `401`: Unauthorized
- `403`: Insufficient permissions (not an admin)

---

## User Profile Management

### 1. Get Own Profile
Retrieve your own profile information.

**Endpoint:** `GET /users/me`

**Headers:**
```
Authorization: Bearer <accessToken>
```

**Response (200):**
```json
{
  "success": true,
  "message": "Profile retrieved successfully",
  "data": {
    "user": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user",
      "isActive": true,
      "phone": "+1234567890",
      "avatar": "https://example.com/avatar.jpg",
      "address": {
        "street": "123 Main St",
        "city": "New York",
        "state": "NY",
        "zip": "10001",
        "country": "USA"
      },
      "createdAt": "2024-01-15T10:30:00Z",
      "updatedAt": "2024-01-15T10:30:00Z"
    }
  }
}
```

**Error Responses:**
- `404`: User not found

---

### 2. Update Own Profile
Update your profile information. Only provided fields will be updated.

**Endpoint:** `PATCH /users/me`

**Headers:**
```
Authorization: Bearer <accessToken>
```

**Request Body:** (All fields optional)
```json
{
  "name": "John Doe",
  "phone": "+1234567890",
  "avatar": "https://example.com/avatar.jpg",
  "address": {
    "street": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zip": "10001",
    "country": "USA"
  }
}
```

**Request Body Fields:**
- `name` (optional, max 100 chars): Your full name
- `phone` (optional): Your phone number (format: digits, spaces, hyphens, parentheses, plus sign)
- `avatar` (optional, valid URI): Profile picture URL
- `address` (optional): Address object containing:
  - `street` (optional, max 100 chars): Street address
  - `city` (optional, max 50 chars): City name
  - `state` (optional, max 50 chars): State/Province
  - `zip` (optional, max 20 chars): Postal code
  - `country` (optional, max 50 chars): Country name

**Response (200):**
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {
    "user": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user",
      "isActive": true,
      "phone": "+1234567890",
      "avatar": "https://example.com/avatar.jpg",
      "address": {
        "street": "123 Main St",
        "city": "New York",
        "state": "NY",
        "zip": "10001",
        "country": "USA"
      },
      "updatedAt": "2024-01-15T11:30:00Z"
    }
  }
}
```

**Error Responses:**
- `400`: Validation error
- `404`: User not found

---

**Headers:**
```
Authorization: Bearer <accessToken>
Role: admin
```

**URL Parameters:**
- `userId`: The ID of the user whose profile to retrieve

**Response (200):**
```json
{
  "success": true,
  "message": "Profile retrieved successfully",
  "data": {
    "profile": {
      "_id": "507f1f77bcf86cd799439012",
      "user": {
        "_id": "507f1f77bcf86cd799439011",
        "name": "John Doe",
        "email": "john@example.com"
      },
      "firstName": "John",
      "lastName": "Doe"
    }
  }
}
```

---

## Error Handling

All error responses follow this format:

```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error message (development only)"
}
```

### Validation Error Format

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

---

## Status Codes

| Code | Meaning |
|------|---------|
| 200 | OK - Request successful |
| 201 | Created - Resource created successfully |
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - Invalid credentials or token |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Resource not found |
| 409 | Conflict - Resource already exists |
| 500 | Internal Server Error |

---

## Authorization

All protected endpoints require the `Authorization` header with a valid JWT token:

```
Authorization: Bearer <access_token>
```

The token is obtained from the login or register endpoint and should be included in subsequent requests.

---

## Rate Limiting (Future Enhancement)

Rate limiting will be implemented in production to prevent abuse. Typical limits:
- 5 requests per minute for auth endpoints
- 30 requests per minute for other endpoints

---

## Data Validation Rules

### User Registration
- Name: 2-50 characters
- Email: Valid email format, must be unique
- Password: Minimum 6 characters

### Profile Creation/Update
- Phone: Valid phone format
- Website: Valid URL format
- Bio: Maximum 500 characters
