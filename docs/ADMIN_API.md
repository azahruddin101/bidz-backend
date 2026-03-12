# Admin Panel API Documentation

## Overview

This document provides comprehensive documentation for all API endpoints available for the Admin Panel. All admin endpoints require authentication with admin-level privileges.

**Base URL:** `http://localhost:5000/api`

**Admin Endpoints Available:**
- User Management (`/api/users`) - Manage system users
- Subscription Plans (`/api/admin/plans`) - Manage subscription offerings
- Subscription Management (`/api/admin/subscriptions`) - Manage user subscriptions  
- Statistics (`/api/admin/statistics`) - View analytics and revenue data

## Table of Contents

1. [Authentication & Authorization](#authentication--authorization)
2. [User Management](#user-management)
   - [Get All Users](#get-all-users)
   - [Delete User](#delete-user)
   - [Disable User](#disable-user)
   - [Enable User](#enable-user)
   - [Get Deleted Users](#get-deleted-users)
3. [Subscription Plan Management](#subscription-plan-management)
   - [Create Plan](#create-plan)
   - [Get All Plans](#get-all-plans)
   - [Get Plan Details](#get-plan-details)
   - [Update Plan](#update-plan)
   - [Delete Plan](#delete-plan)
4. [Subscription Management](#subscription-management)
   - [Manage User Subscription](#manage-user-subscription)
5. [Statistics & Analytics](#statistics--analytics)
   - [Get Subscription Statistics](#get-subscription-statistics)
6. [Response Formats](#response-formats)
7. [Error Handling](#error-handling)
8. [Common Query Parameters](#common-query-parameters)

---

## Authentication & Authorization

All admin endpoints require:
- **Bearer Token Authentication** via `Authorization` header
- **Admin Role** - User must have `role: 'admin'` in their account

### Example Header:
```http
Authorization: Bearer <your_jwt_token>
```

### Authorization Levels:
- `admin` - Full access to all admin operations

**Note:** Non-admin users will receive a `403 Forbidden` response.

---

## User Management

Manage system users including viewing, disabling, enabling, and deletion.

### Get All Users

Retrieve all users with support for filtering, searching, and pagination.

**Endpoint:** `GET /api/users`

**Authentication:** Required (Any authenticated user, but typically admin)

**Request Headers:**
```http
Authorization: Bearer <jwt-token>
```

**Query Parameters:**

| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| status | string | No | Filter by user status | "active", "inactive" |
| role | string | No | Filter by user role | "user", "admin" |
| search | string | No | Search by name or email (case-insensitive) | "john" |
| page | integer | No | Page number for pagination (default: 1) | 1, 2, 3 |
| limit | integer | No | Results per page (default: 10) | 10, 20, 50 |

**Example URLs:**
- `GET /api/users` - Get first page of all users
- `GET /api/users?status=active&role=user&page=2&limit=20` - Get active regular users, page 2
- `GET /api/users?search=john@example.com` - Search by email
- `GET /api/users?search=john&status=active` - Search by name and filter by status

**Response (200 - OK):**
```json
{
  "success": true,
  "message": "Users retrieved successfully",
  "data": {
    "users": [
      {
        "_id": "507f1f77bcf86cd799439001",
        "name": "John Doe",
        "email": "john@example.com",
        "role": "user",
        "isActive": true,
        "lastLogin": "2024-02-14T10:30:00Z",
        "phone": "+1234567890",
        "avatar": "https://example.com/avatar.jpg",
        "address": {
          "street": "123 Main St",
          "city": "New York",
          "state": "NY",
          "zip": "10001",
          "country": "USA"
        },
        "createdAt": "2024-01-10T08:00:00Z",
        "updatedAt": "2024-02-14T10:30:00Z"
      },
      {
        "_id": "507f1f77bcf86cd799439002",
        "name": "Jane Smith",
        "email": "jane@example.com",
        "role": "admin",
        "isActive": true,
        "lastLogin": "2024-02-13T15:45:00Z",
        "phone": "+0987654321",
        "avatar": null,
        "address": {
          "street": "",
          "city": "",
          "state": "",
          "zip": "",
          "country": ""
        },
        "createdAt": "2024-01-05T12:00:00Z",
        "updatedAt": "2024-02-13T15:45:00Z"
      }
    ],
    "pagination": {
      "total": 156,
      "page": 1,
      "limit": 10,
      "pages": 16
    }
  }
}
```

**Error Responses:**

| Status | Message | Description |
|--------|---------|-------------|
| 401 | Unauthorized | Missing or invalid JWT token |
| 500 | Error retrieving users | Server error |

**curl Example:**
```bash
curl -X GET "http://localhost:5000/api/users?status=active&role=user&page=1&limit=20" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

---

### Delete User

Administratively delete a user and move them to the deleted users archive. This is a soft delete that preserves the user record for audit purposes.

**Endpoint:** `DELETE /api/users/:userId`

**Authentication:** Required (Admin only)

**Request Headers:**
```http
Authorization: Bearer <jwt-token>
Content-Type: application/json
```

**URL Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| userId | string (MongoDB ObjectId) | Yes | Unique identifier of the user to delete |

**Request Body:**
```json
{
  "reason": "Violating community guidelines"
}
```

**Request Parameters:**

| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| reason | string | No | Reason for deleting the user (max 500 chars) | "Violating community guidelines" |

**Response (200 - OK):**
```json
{
  "success": true,
  "message": "User deleted successfully"
}
```

**Error Responses:**

| Status | Message | Description |
|--------|---------|-------------|
| 404 | User not found | User with given ID does not exist |
| 401 | Unauthorized | Missing or invalid JWT token |
| 403 | Admin access required | User is not an admin |
| 500 | Error deleting user | Server error |

**Notes:**
- This is a soft delete - the user is moved to the DeletedUsers collection
- User data is preserved with deletion timestamp and reason
- These records can be viewed in the [Get Deleted Users](#get-deleted-users) endpoint
- The deleted user account cannot be recovered through the API

**curl Example:**
```bash
curl -X DELETE http://localhost:5000/api/users/507f1f77bcf86cd799439001 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -d '{
    "reason": "Account violating community guidelines"
  }'
```

---

### Disable User

Disable a user account, preventing them from accessing the system while preserving all their data.

**Endpoint:** `PATCH /api/users/:userId/disable`

**Authentication:** Required (Admin only)

**Request Headers:**
```http
Authorization: Bearer <jwt-token>
```

**URL Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| userId | string (MongoDB ObjectId) | Yes | Unique identifier of the user to disable |

**Response (200 - OK):**
```json
{
  "success": true,
  "message": "User disabled successfully",
  "data": {
    "user": {
      "_id": "507f1f77bcf86cd799439001",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user",
      "isActive": false,
      "lastLogin": "2024-02-14T10:30:00Z",
      "phone": "+1234567890",
      "avatar": "https://example.com/avatar.jpg",
      "address": {
        "street": "123 Main St",
        "city": "New York",
        "state": "NY",
        "zip": "10001",
        "country": "USA"
      },
      "createdAt": "2024-01-10T08:00:00Z",
      "updatedAt": "2024-02-15T11:00:00Z"
    }
  }
}
```

**Error Responses:**

| Status | Message | Description |
|--------|---------|-------------|
| 404 | User not found | User with given ID does not exist |
| 401 | Unauthorized | Missing or invalid JWT token |
| 403 | Admin access required | User is not an admin |
| 500 | Error disabling user | Server error |

**Notes:**
- Disabled users cannot log in or access the system
- User data is preserved and can be re-enabled at any time
- Disabled users' active subscriptions remain unchanged
- Can be reversed with the [Enable User](#enable-user) endpoint

**curl Example:**
```bash
curl -X PATCH http://localhost:5000/api/users/507f1f77bcf86cd799439001/disable \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

---

### Enable User

Re-enable a previously disabled user account, allowing them to access the system again.

**Endpoint:** `PATCH /api/users/:userId/enable`

**Authentication:** Required (Admin only)

**Request Headers:**
```http
Authorization: Bearer <jwt-token>
```

**URL Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| userId | string (MongoDB ObjectId) | Yes | Unique identifier of the user to enable |

**Response (200 - OK):**
```json
{
  "success": true,
  "message": "User enabled successfully",
  "data": {
    "user": {
      "_id": "507f1f77bcf86cd799439001",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user",
      "isActive": true,
      "lastLogin": "2024-02-14T10:30:00Z",
      "phone": "+1234567890",
      "avatar": "https://example.com/avatar.jpg",
      "address": {
        "street": "123 Main St",
        "city": "New York",
        "state": "NY",
        "zip": "10001",
        "country": "USA"
      },
      "createdAt": "2024-01-10T08:00:00Z",
      "updatedAt": "2024-02-15T11:05:00Z"
    }
  }
}
```

**Error Responses:**

| Status | Message | Description |
|--------|---------|-------------|
| 404 | User not found | User with given ID does not exist |
| 401 | Unauthorized | Missing or invalid JWT token |
| 403 | Admin access required | User is not an admin |
| 500 | Error enabling user | Server error |

**Notes:**
- Re-enables access for the disabled user
- User can log in normally after enabling
- All user data is restored and preserved
- Can be disabled again at any time

**curl Example:**
```bash
curl -X PATCH http://localhost:5000/api/users/507f1f77bcf86cd799439001/enable \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

---

### Get Deleted Users

Retrieve all deleted/archived users with support for filtering, searching, and pagination.

**Endpoint:** `GET /api/users/deleted`

**Authentication:** Required (Admin only)

**Request Headers:**
```http
Authorization: Bearer <jwt-token>
```

**Query Parameters:**

| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| search | string | No | Search by name or email (case-insensitive) | "john@example.com" |
| role | string | No | Filter by user role | "user", "admin" |
| page | integer | No | Page number for pagination (default: 1) | 1, 2, 3 |
| limit | integer | No | Results per page (default: 10) | 10, 20, 50 |

**Example URLs:**
- `GET /api/users/deleted` - Get first page of all deleted users
- `GET /api/users/deleted?role=user&page=2` - Get deleted regular users, page 2
- `GET /api/users/deleted?search=jane` - Search deleted users by name
- `GET /api/users/deleted?search=admin@example.com&role=admin` - Search deleted admins by email

**Response (200 - OK):**
```json
{
  "success": true,
  "message": "Deleted users retrieved successfully",
  "data": {
    "deletedUsers": [
      {
        "_id": "607f1f77bcf86cd799439020",
        "originalUserId": "507f1f77bcf86cd799439010",
        "name": "Old User",
        "email": "olduser@example.com",
        "role": "user",
        "deletedAt": "2024-02-14T08:30:00Z",
        "deletedBy": "admin",
        "deletedByUserId": "507f1f77bcf86cd799439002",
        "reason": "Violating community guidelines",
        "createdAt": "2024-02-14T08:30:00Z",
        "updatedAt": "2024-02-14T08:30:00Z"
      },
      {
        "_id": "607f1f77bcf86cd799439021",
        "originalUserId": "507f1f77bcf86cd799439011",
        "name": "Deleted Admin",
        "email": "deletedadmin@example.com",
        "role": "admin",
        "deletedAt": "2024-02-10T15:20:00Z",
        "deletedBy": "self",
        "deletedByUserId": null,
        "reason": "Using competitor service",
        "createdAt": "2024-02-10T15:20:00Z",
        "updatedAt": "2024-02-10T15:20:00Z"
      }
    ],
    "pagination": {
      "total": 42,
      "page": 1,
      "limit": 10,
      "pages": 5
    }
  }
}
```

**Response Properties:**

| Property | Type | Description |
|----------|------|-------------|
| originalUserId | ObjectId | ID of the original user before deletion |
| deletedAt | Date | When the user was deleted |
| deletedBy | string | Who deleted the user ("admin" or "self") |
| deletedByUserId | ObjectId | ID of the admin who deleted the user (null if self-deleted) |
| reason | string | Reason provided for deletion |

**Error Responses:**

| Status | Message | Description |
|--------|---------|-------------|
| 401 | Unauthorized | Missing or invalid JWT token |
| 403 | Admin access required | User is not an admin |
| 500 | Error retrieving deleted users | Server error |

**curl Example:**
```bash
curl -X GET "http://localhost:5000/api/users/deleted?role=user&search=test&page=1&limit=20" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

---

## Subscription Plan Management

Manage subscription plans including creation, updates, and lifecycle management.

### Create Plan

Create a new subscription plan.

**Endpoint:** `POST /api/admin/plans`

**Authentication:** Required (Admin only)

**Request Headers:**
```http
Authorization: Bearer <jwt-token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "name": "go",
  "displayName": "Basic Plan",
  "description": "Get started with our basic subscription",
  "price": 99,
  "currency": "INR",
  "documentsAllowed": 1,
  "durationDays": 30,
  "features": [
    "Download 1 document",
    "Valid for 30 days",
    "Email support"
  ]
}
```

**Request Parameters:**

| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| name | string | Yes | Plan identifier (must be unique) | "go", "plus", "pro" |
| displayName | string | Yes | Human-readable plan name | "Basic Plan" |
| description | string | No | Plan description | "Get started..." |
| price | number | Yes | Price in selected currency | 99 |
| currency | string | No | Currency code (default: INR) | "INR", "USD" |
| documentsAllowed | number | Yes | Number of documents allowed (-1 for unlimited) | 1, 5, -1 |
| durationDays | number | No | Plan duration in days (default: 30) | 30, 90, 365 |
| features | array | No | List of plan features | ["Feature 1", "Feature 2"] |

**Response (201 - Created):**
```json
{
  "success": true,
  "message": "Plan created successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "go",
    "displayName": "Basic Plan",
    "description": "Get started with our basic subscription",
    "price": 99,
    "currency": "INR",
    "documentsAllowed": 1,
    "durationDays": 30,
    "features": [
      "Download 1 document",
      "Valid for 30 days",
      "Email support"
    ],
    "isActive": true,
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-01-15T10:30:00Z"
  }
}
```

**Error Responses:**

| Status | Message | Description |
|--------|---------|-------------|
| 400 | Invalid plan name. Must be one of: go, plus, pro | Invalid plan name provided |
| 400 | Plan "[name]" already exists | Plan with given name already exists in database |
| 401 | Unauthorized | Missing or invalid JWT token |
| 403 | Admin access required | User is not an admin |
| 500 | Error creating plan | Server error |

**curl Example:**
```bash
curl -X POST http://localhost:5000/api/admin/plans \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -d '{
    "name": "go",
    "displayName": "Basic Plan",
    "price": 99,
    "documentsAllowed": 1
  }'
```

---

### Get All Plans

Retrieve all subscription plans with optional filtering.

**Endpoint:** `GET /api/admin/plans`

**Authentication:** Required (Admin only)

**Request Headers:**
```http
Authorization: Bearer <jwt-token>
```

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| isActive | boolean | No | Filter by active status (true/false) |

**Example URLs:**
- `GET /api/admin/plans` - Get all plans
- `GET /api/admin/plans?isActive=true` - Get active plans only
- `GET /api/admin/plans?isActive=false` - Get inactive plans only

**Response (200 - OK):**
```json
{
  "success": true,
  "message": "All plans fetched successfully",
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "name": "go",
      "displayName": "Basic Plan",
      "description": "Get started with our basic subscription",
      "price": 99,
      "currency": "INR",
      "documentsAllowed": 1,
      "durationDays": 30,
      "features": [
        "Download 1 document",
        "Valid for 30 days"
      ],
      "isActive": true,
      "createdAt": "2024-01-15T10:30:00Z",
      "updatedAt": "2024-01-15T10:30:00Z"
    },
    {
      "_id": "507f1f77bcf86cd799439012",
      "name": "plus",
      "displayName": "Plus Plan",
      "description": "Enhanced subscription with more documents",
      "price": 299,
      "currency": "INR",
      "documentsAllowed": 5,
      "durationDays": 30,
      "features": [
        "Download 5 documents",
        "Redownload same document",
        "Priority support"
      ],
      "isActive": true,
      "createdAt": "2024-01-15T10:35:00Z",
      "updatedAt": "2024-01-15T10:35:00Z"
    },
    {
      "_id": "507f1f77bcf86cd799439013",
      "name": "pro",
      "displayName": "Pro Plan",
      "description": "Unlimited documents subscription",
      "price": 999,
      "currency": "INR",
      "documentsAllowed": -1,
      "durationDays": 30,
      "features": [
        "Unlimited documents",
        "Redownload documents",
        "24/7 priority support"
      ],
      "isActive": true,
      "createdAt": "2024-01-15T10:40:00Z",
      "updatedAt": "2024-01-15T10:40:00Z"
    }
  ]
}
```

**Error Responses:**

| Status | Message | Description |
|--------|---------|-------------|
| 401 | Unauthorized | Missing or invalid JWT token |
| 403 | Admin access required | User is not an admin |
| 500 | Error fetching plans | Server error |

**curl Example:**
```bash
curl -X GET "http://localhost:5000/api/admin/plans?isActive=true" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

---

### Get Plan Details

Retrieve detailed information about a specific subscription plan.

**Endpoint:** `GET /api/admin/plans/:planId`

**Authentication:** Required (Admin only)

**Request Headers:**
```http
Authorization: Bearer <jwt-token>
```

**URL Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| planId | string (MongoDB ObjectId) | Yes | Unique identifier of the plan |

**Response (200 - OK):**
```json
{
  "success": true,
  "message": "Plan details fetched successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "go",
    "displayName": "Basic Plan",
    "description": "Get started with our basic subscription",
    "price": 99,
    "currency": "INR",
    "documentsAllowed": 1,
    "durationDays": 30,
    "features": [
      "Download 1 document",
      "Valid for 30 days",
      "Email support"
    ],
    "isActive": true,
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-01-15T10:30:00Z"
  }
}
```

**Error Responses:**

| Status | Message | Description |
|--------|---------|-------------|
| 404 | Plan not found | Plan with given ID does not exist |
| 401 | Unauthorized | Missing or invalid JWT token |
| 403 | Admin access required | User is not an admin |
| 500 | Error fetching plan details | Server error |

**curl Example:**
```bash
curl -X GET http://localhost:5000/api/admin/plans/507f1f77bcf86cd799439011 \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

---

### Update Plan

Update an existing subscription plan. The plan name cannot be changed.

**Endpoint:** `PUT /api/admin/plans/:planId`

**Authentication:** Required (Admin only)

**Request Headers:**
```http
Authorization: Bearer <jwt-token>
Content-Type: application/json
```

**URL Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| planId | string (MongoDB ObjectId) | Yes | Unique identifier of the plan |

**Request Body (all fields optional):**
```json
{
  "displayName": "Premium Basic Plan",
  "description": "Updated description",
  "price": 149,
  "documentsAllowed": 2,
  "durationDays": 60,
  "features": [
    "Download 2 documents",
    "Valid for 60 days",
    "Email support",
    "New Feature"
  ],
  "isActive": true
}
```

**Request Parameters:**

| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| displayName | string | No | Human-readable plan name | "Premium Basic Plan" |
| description | string | No | Plan description | "Updated description" |
| price | number | No | Price in selected currency | 149 |
| documentsAllowed | number | No | Number of documents allowed | 2, 5, -1 |
| durationDays | number | No | Plan duration in days | 60, 90, 365 |
| features | array | No | List of plan features | ["Feature 1", "Feature 2"] |
| isActive | boolean | No | Activate or deactivate the plan | true, false |

**Response (200 - OK):**
```json
{
  "success": true,
  "message": "Plan updated successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "go",
    "displayName": "Premium Basic Plan",
    "description": "Updated description",
    "price": 149,
    "currency": "INR",
    "documentsAllowed": 2,
    "durationDays": 60,
    "features": [
      "Download 2 documents",
      "Valid for 60 days",
      "Email support",
      "New Feature"
    ],
    "isActive": true,
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-01-15T11:15:00Z"
  }
}
```

**Error Responses:**

| Status | Message | Description |
|--------|---------|-------------|
| 404 | Plan not found | Plan with given ID does not exist |
| 401 | Unauthorized | Missing or invalid JWT token |
| 403 | Admin access required | User is not an admin |
| 500 | Error updating plan | Server error |

**curl Example:**
```bash
curl -X PUT http://localhost:5000/api/admin/plans/507f1f77bcf86cd799439011 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -d '{
    "displayName": "Premium Basic Plan",
    "price": 149,
    "documentsAllowed": 2
  }'
```

---

### Delete Plan

Delete (deactivate) a subscription plan. Plans with active subscriptions cannot be deleted but can be deactivated.

**Endpoint:** `DELETE /api/admin/plans/:planId`

**Authentication:** Required (Admin only)

**Request Headers:**
```http
Authorization: Bearer <jwt-token>
```

**URL Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| planId | string (MongoDB ObjectId) | Yes | Unique identifier of the plan |

**Response (200 - OK):**
```json
{
  "success": true,
  "message": "Plan deleted successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "go",
    "displayName": "Basic Plan",
    "description": "Get started with our basic subscription",
    "price": 99,
    "currency": "INR",
    "documentsAllowed": 1,
    "durationDays": 30,
    "features": [
      "Download 1 document",
      "Valid for 30 days",
      "Email support"
    ],
    "isActive": false,
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-01-15T12:00:00Z"
  }
}
```

**Error Responses:**

| Status | Message | Description |
|--------|---------|-------------|
| 400 | Cannot delete plan with [N] active subscriptions. Deactivate instead. | Plan has active subscriptions |
| 404 | Plan not found | Plan with given ID does not exist |
| 401 | Unauthorized | Missing or invalid JWT token |
| 403 | Admin access required | User is not an admin |
| 500 | Error deleting plan | Server error |

**Notes:**
- Deletion is a soft delete that deactivates the plan (sets `isActive` to `false`)
- Plans with active subscriptions cannot be deleted - deactivate using the Update endpoint instead
- Users with active subscriptions under a deactivated plan can continue using their subscription

**curl Example:**
```bash
curl -X DELETE http://localhost:5000/api/admin/plans/507f1f77bcf86cd799439011 \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

---

## Subscription Management

Manage user subscriptions including extension and cancellation.

### Manage User Subscription

Extend or cancel a user's active subscription.

**Endpoint:** `PUT /api/admin/subscriptions/:userId`

**Authentication:** Required (Admin only)

**Request Headers:**
```http
Authorization: Bearer <jwt-token>
Content-Type: application/json
```

**URL Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| userId | string (MongoDB ObjectId) | Yes | Unique identifier of the user |

**Request Body:**

#### Extend Subscription:
```json
{
  "action": "extend",
  "daysToAdd": 30
}
```

#### Cancel Subscription:
```json
{
  "action": "cancel",
  "reason": "User requested cancellation"
}
```

**Request Parameters:**

| Parameter | Type | Required | Description | Actions |
|-----------|------|----------|-------------|---------|
| action | string | Yes | Action to perform | "extend", "cancel" |
| daysToAdd | number | Conditional | Days to add to subscription | Required when action is "extend" |
| reason | string | No | Reason for cancellation | Optional when action is "cancel" |

**Response (200 - OK) - Extend Action:**
```json
{
  "success": true,
  "message": "Subscription extended by 30 days",
  "data": {
    "_id": "607f1f77bcf86cd799439015",
    "userId": "507f1f77bcf86cd799439001",
    "planId": "507f1f77bcf86cd799439011",
    "status": "active",
    "startDate": "2024-01-15T10:30:00Z",
    "endDate": "2024-03-15T10:30:00Z",
    "paymentId": "507f1f77bcf86cd799439020",
    "autoRenew": false,
    "cancellationDate": null,
    "cancellationReason": null,
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-02-14T15:45:00Z"
  }
}
```

**Response (200 - OK) - Cancel Action:**
```json
{
  "success": true,
  "message": "Subscription cancelled by admin",
  "data": {
    "_id": "607f1f77bcf86cd799439015",
    "userId": "507f1f77bcf86cd799439001",
    "planId": "507f1f77bcf86cd799439011",
    "status": "cancelled",
    "startDate": "2024-01-15T10:30:00Z",
    "endDate": "2024-02-14T10:30:00Z",
    "paymentId": "507f1f77bcf86cd799439020",
    "autoRenew": false,
    "cancellationDate": "2024-02-14T15:50:00Z",
    "cancellationReason": "User requested cancellation",
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-02-14T15:50:00Z"
  }
}
```

**Error Responses:**

| Status | Message | Description |
|--------|---------|-------------|
| 400 | Invalid action | Action is not "extend" or "cancel" |
| 404 | Active subscription not found for user | User has no active subscription |
| 401 | Unauthorized | Missing or invalid JWT token |
| 403 | Admin access required | User is not an admin |
| 500 | Error managing subscription | Server error |

**curl Examples:**

Extend subscription:
```bash
curl -X PUT http://localhost:5000/api/admin/subscriptions/507f1f77bcf86cd799439001 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -d '{
    "action": "extend",
    "daysToAdd": 30
  }'
```

Cancel subscription:
```bash
curl -X PUT http://localhost:5000/api/admin/subscriptions/507f1f77bcf86cd799439001 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -d '{
    "action": "cancel",
    "reason": "User requested"
  }'
```

---

## Statistics & Analytics

### Get Subscription Statistics

Retrieve comprehensive subscription and revenue statistics across all plans.

**Endpoint:** `GET /api/admin/statistics`

**Authentication:** Required (Admin only)

**Request Headers:**
```http
Authorization: Bearer <jwt-token>
```

**Response (200 - OK):**
```json
{
  "success": true,
  "message": "Subscription statistics fetched successfully",
  "data": {
    "byPlan": {
      "go": {
        "planName": "Basic Plan",
        "price": 99,
        "active": 45,
        "expired": 12,
        "cancelled": 3,
        "totalRevenue": 4851,
        "totalSubscriptions": 60
      },
      "plus": {
        "planName": "Plus Plan",
        "price": 299,
        "active": 28,
        "expired": 5,
        "cancelled": 2,
        "totalRevenue": 8372,
        "totalSubscriptions": 35
      },
      "pro": {
        "planName": "Pro Plan",
        "price": 999,
        "active": 12,
        "expired": 2,
        "cancelled": 1,
        "totalRevenue": 11988,
        "totalSubscriptions": 15
      }
    },
    "overall": {
      "totalActiveUsers": 85,
      "totalRevenue": 25211,
      "totalPayments": 110
    }
  }
}
```

**Response Structure Explanation:**

**By Plan Statistics:**
- `planName` - Human-readable plan name
- `price` - Plan price
- `active` - Number of currently active subscriptions
- `expired` - Number of expired subscriptions
- `cancelled` - Number of cancelled subscriptions
- `totalRevenue` - Total revenue generated from this plan (in smallest currency units)
- `totalSubscriptions` - Total count of all subscriptions for this plan

**Overall Statistics:**
- `totalActiveUsers` - Unique count of users with active subscriptions
- `totalRevenue` - Total revenue generated from all successful payments
- `totalPayments` - Total count of successful payments

**Error Responses:**

| Status | Message | Description |
|--------|---------|-------------|
| 401 | Unauthorized | Missing or invalid JWT token |
| 403 | Admin access required | User is not an admin |
| 500 | Error fetching statistics | Server error |

**curl Example:**
```bash
curl -X GET http://localhost:5000/api/admin/statistics \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

---

## Response Formats

### Success Response Format

All successful responses follow this format:

```json
{
  "success": true,
  "message": "Descriptive message about the operation",
  "data": {
    // Response data varies by endpoint
  }
}
```

### Error Response Format

All error responses follow this format:

```json
{
  "success": false,
  "message": "Error description",
  "error": "Additional error details (optional)"
}
```

---

## Error Handling

### HTTP Status Codes

| Status Code | Meaning | Example Scenarios |
|-------------|---------|-------------------|
| 200 | OK | Successful GET, PUT requests |
| 201 | Created | Successful resource creation (POST) |
| 400 | Bad Request | Invalid input, malformed request body |
| 401 | Unauthorized | Missing or invalid JWT token |
| 403 | Forbidden | Insufficient permissions (not an admin) |
| 404 | Not Found | Resource does not exist |
| 500 | Internal Server Error | Server-side error during processing |

### Common Error Messages

| Error Message | Cause | Solution |
|---|---|---|
| Unauthorized | Missing or invalid JWT token | Ensure valid token is included in Authorization header |
| Admin access required | User is not an admin | Request an admin account or use admin credentials |
| Plan not found | Plan ID doesn't exist | Verify the plan ID and ensure it exists |
| Active subscription not found for user | User has no active subscription | Check user ID and ensure they have an active subscription |
| Cannot delete plan with [N] active subscriptions | Plan has active subscriptions | Deactivate the plan instead using PUT endpoint |
| Invalid plan name. Must be one of: go, plus, pro | Wrong plan name provided | Use only: "go", "plus", or "pro" |

---

## Common Query Parameters

### Filtering Parameters

Used in GET requests to filter results:

```
GET /api/admin/plans?isActive=true
GET /api/admin/plans?isActive=false
```

### Pagination (Future Enhancement)

Currently not implemented but planned for future versions:
- `page` - Page number (1-based)
- `limit` - Results per page
- `sort` - Sort field and direction

---

## Rate Limiting

**Current Status:** Not implemented

Rate limiting may be added in future versions to prevent abuse.

---

## Webhooks & Events

**Current Status:** Not implemented

Webhook support for subscription events may be added in future versions.

---

## Testing the API

### Using cURL

```bash
# Get all users with filters
curl -X GET "http://localhost:5000/api/users?status=active&role=user&page=1&limit=10" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Delete a user
curl -X DELETE http://localhost:5000/api/users/507f1f77bcf86cd799439001 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{"reason": "Account violation"}'

# Disable a user
curl -X PATCH http://localhost:5000/api/users/507f1f77bcf86cd799439001/disable \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Enable a user
curl -X PATCH http://localhost:5000/api/users/507f1f77bcf86cd799439001/enable \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Get deleted users
curl -X GET "http://localhost:5000/api/users/deleted?page=1&limit=20" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Get all plans
curl -X GET http://localhost:5000/api/admin/plans \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Create a new plan
curl -X POST http://localhost:5000/api/admin/plans \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "name": "go",
    "displayName": "Basic Plan",
    "price": 99,
    "documentsAllowed": 1
  }'

# Get subscription statistics
curl -X GET http://localhost:5000/api/admin/statistics \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Manage user subscription
curl -X PUT http://localhost:5000/api/admin/subscriptions/507f1f77bcf86cd799439001 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "action": "extend",
    "daysToAdd": 30
  }'
```

### Using Postman

1. Import the endpoints into Postman
2. Set the Authorization type to "Bearer Token"
3. Add your JWT token to the token field
4. Request body should be JSON with proper Content-Type header

### Using JavaScript Fetch API

```javascript
const token = 'YOUR_JWT_TOKEN';
const API_URL = 'http://localhost:5000/api';

// Get all users
fetch(`${API_URL}/users?status=active&page=1&limit=10`, {
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
})
.then(res => res.json())
.then(data => console.log('Users:', data))
.catch(err => console.error(err));

// Delete a user
fetch(`${API_URL}/users/507f1f77bcf86cd799439001`, {
  method: 'DELETE',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    reason: 'Account violation'
  })
})
.then(res => res.json())
.then(data => console.log(data))
.catch(err => console.error(err));

// Disable a user
fetch(`${API_URL}/users/507f1f77bcf86cd799439001/disable`, {
  method: 'PATCH',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
})
.then(res => res.json())
.then(data => console.log('User disabled:', data))
.catch(err => console.error(err));

// Enable a user
fetch(`${API_URL}/users/507f1f77bcf86cd799439001/enable`, {
  method: 'PATCH',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
})
.then(res => res.json())
.then(data => console.log('User enabled:', data))
.catch(err => console.error(err));

// Get deleted users
fetch(`${API_URL}/users/deleted?page=1&limit=10`, {
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
})
.then(res => res.json())
.then(data => console.log('Deleted users:', data))
.catch(err => console.error(err));

// Get all plans
fetch(`${API_URL}/admin/plans`, {
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
})
.then(res => res.json())
.then(data => console.log('Plans:', data))
.catch(err => console.error(err));

// Create a plan
fetch(`${API_URL}/admin/plans`, {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    name: 'go',
    displayName: 'Basic Plan',
    price: 99,
    documentsAllowed: 1
  })
})
.then(res => res.json())
.then(data => console.log('Plan created:', data))
.catch(err => console.error(err));

// Get subscription statistics
fetch(`${API_URL}/admin/statistics`, {
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
})
.then(res => res.json())
.then(data => console.log('Statistics:', data))
.catch(err => console.error(err));

// Extend user subscription
fetch(`${API_URL}/admin/subscriptions/507f1f77bcf86cd799439001`, {
  method: 'PUT',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    action: 'extend',
    daysToAdd: 30
  })
})
.then(res => res.json())
.then(data => console.log('Subscription extended:', data))
.catch(err => console.error(err));
```

---

## Best Practices

### For Admin Panel Implementation

1. **Always validate user role** - Ensure only admin users can access these endpoints
2. **Use HTTPS in production** - JWT tokens should only be transmitted over encrypted connections
3. **Implement request validation** - Validate all input data before sending to API
4. **Handle errors gracefully** - Display user-friendly error messages in the UI
5. **Cache plan data** - Plans don't change frequently, consider caching them in the frontend
6. **Monitor statistics** - Regularly check statistics endpoint for business insights
7. **Implement confirmation dialogs** - Especially for delete and cancel operations
8. **Audit log important actions** - Log all admin operations for compliance
9. **User account management**
   - Implement search/filter UI for finding users quickly
   - Show user status (active/inactive) prominently
   - Provide confirmation before disabling/deleting accounts
   - Display deletion reason when viewing deleted users
   - Group user actions (disable, enable, delete) in action menus
10. **Subscription management**
   - Show plan popularity in statistics dashboard
   - Provide bulk action capabilities for user subscriptions
   - Display subscription status clearly (active, expired, cancelled)
   - Alert admins of plans with active subscriptions before deletion

### For API Integration

1. **Accept only expected fields** - Whitelist accepted parameters before sending
2. **Validate IDs format** - Ensure IDs are valid MongoDB ObjectIds
3. **Handle token expiration** - Implement refresh token logic
4. **Use appropriate HTTP methods** - GET for retrieval, POST for creation, PUT for updates
5. **Include proper headers** - Always include Content-Type and Authorization headers
6. **Implement exponential backoff** - For retrying failed requests

---

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2024-01-15 | Initial documentation for admin API endpoints |

---

## Support & Debugging

For issues or questions about these APIs:

1. Check the [API_RESPONSE_FORMAT.md](API_RESPONSE_FORMAT.md) for detailed response schemas
2. Review [TESTING.md](TESTING.md) for testing guidelines
3. Check application logs for error details
4. Contact the development team for support

---

## Related Documentation

- [API.md](API.md) - Complete API reference for all endpoints
- [SUBSCRIPTION.md](SUBSCRIPTION.md) - Subscription system overview
- [IMPLEMENTATION_SUMMARY.md](IMPLEMENTATION_SUMMARY.md) - Implementation details
- [TESTING.md](TESTING.md) - Testing guidelines and procedures
- [DEPLOYMENT.md](DEPLOYMENT.md) - Deployment instructions
