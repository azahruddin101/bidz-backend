# API Testing Guide

Complete guide to test all Bidz API endpoints.

## Prerequisites
- Server running on http://localhost:5000
- MongoDB running and connected
- Postman, cURL, or any HTTP client

## Test Scenarios

### 1. Authentication Tests

#### Register User
```
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "confirmPassword": "password123"
}
```

**Expected Response:** 201 Created
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": { ... },
    "accessToken": "token...",
    "refreshToken": "token..."
  }
}
```

#### Login User
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

**Expected Response:** 200 OK
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { ... },
    "accessToken": "token...",
    "refreshToken": "token..."
  }
}
```

**Save the `accessToken` for subsequent requests.**

#### Login with Invalid Credentials
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "wrongpassword"
}
```

**Expected Response:** 401 Unauthorized
```json
{
  "success": false,
  "message": "Invalid credentials"
}
```

#### Logout User
```
POST /api/auth/logout
Authorization: Bearer <accessToken>
```

**Expected Response:** 200 OK
```json
{
  "success": true,
  "message": "Logout successful"
}
```

#### Create Admin (Admin Only)
```
POST /api/auth/create-admin
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "name": "New Admin",
  "email": "admin2@example.com",
  "password": "password123",
  "confirmPassword": "password123"
}
```

**Expected Response:** 201 Created
```json
{
  "success": true,
  "message": "Admin account created successfully",
  "data": {
    "user": {
      "_id": "507f1f77bcf86cd799439015",
      "name": "New Admin",
      "email": "admin2@example.com",
      "role": "admin",
      "isActive": true,
      "isDisabled": false
    }
  }
}
```

#### Create Admin Without Admin Role
```
POST /api/auth/create-admin
Authorization: Bearer <user_token>
Content-Type: application/json

{
  "name": "Unauthorized Admin",
  "email": "unauth@example.com",
  "password": "password123",
  "confirmPassword": "password123"
}
```

**Expected Response:** 403 Forbidden
```json
{
  "success": false,
  "message": "Insufficient permissions"
}
```

#### Create Admin with Duplicate Email
```
POST /api/auth/create-admin
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "name": "Another Admin",
  "email": "john@example.com",
  "password": "password123",
  "confirmPassword": "password123"
}
```

**Expected Response:** 409 Conflict
```json
{
  "success": false,
  "message": "Email already in use"
}
```

---

### 2. User Management Tests

#### Get All Users
```
GET /api/users
Authorization: Bearer <accessToken>
```

**Expected Response:** 200 OK
```json
{
  "success": true,
  "message": "Users retrieved successfully",
  "data": {
    "users": [...],
    "pagination": {
      "total": 10,
      "page": 1,
      "limit": 10,
      "pages": 1
    }
  }
}
```

#### Filter Users by Status
```
GET /api/users?status=active
Authorization: Bearer <accessToken>
```

#### Filter Users by Role
```
GET /api/users?role=admin
Authorization: Bearer <accessToken>
```

#### Search Users
```
GET /api/users?search=john
Authorization: Bearer <accessToken>
```

#### Pagination
```
GET /api/users?page=2&limit=5
Authorization: Bearer <accessToken>
```

#### Combine Filters
```
GET /api/users?status=active&role=user&search=john&page=1&limit=10
Authorization: Bearer <accessToken>
```

#### Delete User (Admin Only)
```
DELETE /api/users/{userId}
Authorization: Bearer <admin_token>
```

**Expected Response:** 200 OK
```json
{
  "success": true,
  "message": "User deleted successfully"
}
```

#### Delete Non-Existent User (Admin Only)
```
DELETE /api/users/invalid_id
Authorization: Bearer <admin_token>
```

**Expected Response:** 404 Not Found
```json
{
  "success": false,
  "message": "User not found"
}
```

#### Delete User Without Admin Role
```
DELETE /api/users/{userId}
Authorization: Bearer <user_token>
```

**Expected Response:** 403 Forbidden
```json
{
  "success": false,
  "message": "Insufficient permissions"
}
```

#### Delete User with Reason (Admin Only)
```
DELETE /api/users/{userId}
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "reason": "Violating community guidelines"
}
```

**Expected Response:** 200 OK
```json
{
  "success": true,
  "message": "User deleted successfully"
}
```

*Note: The reason is stored in the DeletedUsers collection for audit purposes.*

#### Disable User (Admin Only)
```
PATCH /api/users/{userId}/disable
Authorization: Bearer <admin_token>
```

**Expected Response:** 200 OK
```json
{
  "success": true,
  "message": "User disabled successfully",
  "data": {
    "user": { ... }
  }
}
```

#### Enable User (Admin Only)
```
PATCH /api/users/{userId}/enable
Authorization: Bearer <admin_token>
```

**Expected Response:** 200 OK

#### Delete Own Account (With Verification)
```
DELETE /api/users/account/delete
Authorization: Bearer <accessToken>
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

**Expected Response:** 200 OK
```json
{
  "success": true,
  "message": "Account deleted successfully"
}
```

#### Delete Account with Wrong Password
```
DELETE /api/users/account/delete
Authorization: Bearer <accessToken>
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "wrongpassword"
}
```

**Expected Response:** 401 Unauthorized
```json
{
  "success": false,
  "message": "Invalid password"
}
```

#### Delete Own Account with Reason
```
DELETE /api/users/account/delete
Authorization: Bearer <accessToken>
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123",
  "reason": "Using competitor service"
}
```

**Expected Response:** 200 OK
```json
{
  "success": true,
  "message": "Account deleted successfully"
}
```

*Note: The reason is stored in the DeletedUsers collection for audit purposes.*

#### Delete Account with Wrong Email
```
DELETE /api/users/account/delete
Authorization: Bearer <accessToken>
Content-Type: application/json

{
  "email": "wrong@example.com",
  "password": "password123"
}
```

**Expected Response:** 400 Bad Request
```json
{
  "success": false,
  "message": "Email does not match"
}
```

#### Get Deleted Users (Admin Only)
```
GET /api/users/deleted
Authorization: Bearer <admin_token>
```

**Expected Response:** 200 OK
```json
{
  "success": true,
  "message": "Deleted users retrieved successfully",
  "data": {
    "deletedUsers": [
      {
        "_id": "507f1f77bcf86cd799439016",
        "originalUserId": "507f1f77bcf86cd799439011",
        "name": "Deleted User",
        "email": "deleted@example.com",
        "role": "user",
        "deletedAt": "2024-01-15T10:40:00Z",
        "deletedBy": "self"
      }
    ],
    "pagination": {
      "total": 1,
      "page": 1,
      "limit": 10,
      "pages": 1
    }
  }
}
```

#### Filter Deleted Users by Role
```
GET /api/users/deleted?role=admin
Authorization: Bearer <admin_token>
```

#### Search Deleted Users
```
GET /api/users/deleted?search=john
Authorization: Bearer <admin_token>
```

#### Get Deleted Users Without Admin Role
```
GET /api/users/deleted
Authorization: Bearer <user_token>
```

**Expected Response:** 403 Forbidden
```json
{
  "success": false,
  "message": "Insufficient permissions"
}
```

---

### 3. Profile Management Tests

#### Get Own Profile
```
GET /api/users/me
Authorization: Bearer <accessToken>
```

**Expected Response:** 200 OK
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

#### Update Profile (Partial Update)
```
PATCH /api/users/me
Authorization: Bearer <accessToken>
Content-Type: application/json

{
  "name": "Jane Doe",
  "phone": "+9876543210"
}
```

**Expected Response:** 200 OK
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {
    "user": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "Jane Doe",
      "email": "john@example.com",
      "role": "user",
      "isActive": true,
      "phone": "+9876543210",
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

#### Update Profile with Invalid Phone
```
PATCH /api/users/me
Authorization: Bearer <accessToken>
Content-Type: application/json

{
  "phone": "not-a-valid-phone"
}
```

**Expected Response:** 400 Bad Request
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "phone",
      "message": "..."
    }
  ]
}
```

**Expected Response:** 200 OK
```json
{
  "success": true,
  "message": "Profile deleted successfully"
}
```

#### Get User Profile (Admin Only)
```
GET /api/profiles/{userId}
Authorization: Bearer <admin_token>
```

**Expected Response:** 200 OK

#### Get User Profile Without Admin Role
```
GET /api/profiles/{userId}
Authorization: Bearer <user_token>
```

**Expected Response:** 403 Forbidden
```json
{
  "success": false,
  "message": "Insufficient permissions"
}
```

---

### 4. Error Handling Tests

#### Missing Authorization Header
```
GET /api/users
```

**Expected Response:** 401 Unauthorized
```json
{
  "success": false,
  "message": "No authentication token provided"
}
```

#### Invalid Token
```
GET /api/users
Authorization: Bearer invalid_token
```

**Expected Response:** 401 Unauthorized
```json
{
  "success": false,
  "message": "Invalid or expired token"
}
```

#### Non-Existent Route
```
GET /api/invalid-route
Authorization: Bearer <accessToken>
```

**Expected Response:** 404 Not Found
```json
{
  "success": false,
  "message": "Route not found"
}
```

#### Invalid Content-Type
```
POST /api/auth/register
Content-Type: text/plain

{invalid json}
```

**Expected Response:** 400 Bad Request

---

## Postman Collection

Create a Postman Collection for easy testing:

1. Create new Collection: "Bidz API"
2. Add requests for each endpoint
3. Set up variables:
   - `baseUrl`: http://localhost:5000
   - `accessToken`: (set after login)
   - `userId`: (set as needed)

Example Postman request:
```json
{
  "name": "Login User",
  "request": {
    "method": "POST",
    "header": [
      {
        "key": "Content-Type",
        "value": "application/json"
      }
    ],
    "body": {
      "mode": "raw",
      "raw": "{\"email\": \"john@example.com\", \"password\": \"password123\"}"
    },
    "url": {
      "raw": "{{baseUrl}}/api/auth/login",
      "host": ["{{baseUrl}}"],
      "path": ["api", "auth", "login"]
    }
  }
}
```

---

## Validation Test Cases

### Email Validation
- Valid: `user@example.com` ✓
- Valid: `user.name@example.com` ✓
- Invalid: `user@example` ✗
- Invalid: `user@` ✗
- Invalid: `user` ✗

### Password Validation
- Valid: `password123` (6+ characters) ✓
- Invalid: `pass` (less than 6) ✗
- Invalid: `` (empty) ✗

### Phone Validation
- Valid: `+1234567890` ✓
- Valid: `(123) 456-7890` ✓
- Invalid: `abc123def` ✗

---

## Load Testing

Test API with multiple concurrent requests:

```bash
# Using Apache Bench (ab)
ab -n 100 -c 10 http://localhost:5000/health

# Using wrk
wrk -t4 -c100 -d30s http://localhost:5000/health
```

---

## Performance Metrics

Monitor these metrics:
- **Response Time**: Should be < 200ms
- **Error Rate**: Should be < 1%
- **Throughput**: Should handle 100+ req/sec

---

For more information, refer to [API Documentation](API.md)
