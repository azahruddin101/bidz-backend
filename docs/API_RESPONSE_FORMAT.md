# Updated Login & Profile API Response Format

## Overview

The login and profile endpoints have been updated to include subscription plan details in the response. This allows the frontend to immediately display user's subscription status without additional API calls.

---

## Updated Endpoints

### 1. Register
**Endpoint:** `POST /api/auth/register`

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
      "phone": "+91 9876543210",
      "avatar": null,
      "role": "user",
      "isActive": true,
      "address": {},
      "createdAt": "2026-03-06T12:00:00.000Z",
      "updatedAt": "2026-03-06T12:00:00.000Z"
    },
    "subscription": null,
    "subscriptionPlan": null,
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Note:** New users have no subscription (null) until they purchase a plan.

---

### 2. Login
**Endpoint:** `POST /api/auth/login`

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response (200) - Without Subscription:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "+91 9876543210",
      "avatar": null,
      "role": "user",
      "isActive": true,
      "lastLogin": "2026-03-06T12:05:00.000Z",
      "address": {},
      "createdAt": "2026-03-06T12:00:00.000Z",
      "updatedAt": "2026-03-06T12:05:00.000Z"
    },
    "subscription": {
      "isSubscribed": false,
      "subscriptionName": null,
      "expiresAt": null
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Response (200) - With Active Subscription:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "+91 9876543210",
      "avatar": null,
      "role": "user",
      "isActive": true,
      "lastLogin": "2026-03-06T12:05:00.000Z",
      "address": {},
      "createdAt": "2026-03-06T12:00:00.000Z",
      "updatedAt": "2026-03-06T12:05:00.000Z"
    },
    "subscription": {
      "isSubscribed": true,
      "subscriptionName": "Plus Plan",
      "expiresAt": "2026-04-05T23:59:59.999Z"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

> **Note:** Login endpoint returns a simplified subscription object for quick status checks. For full subscription details (plan features, document limits, etc.), use the [Profile API](#3-get-profile).

---

### 3. Get Profile
**Endpoint:** `GET /api/users/profile`  
**Auth:** Required (Bearer token)

**Response (200) - Without Subscription:**
```json
{
  "success": true,
  "message": "Profile retrieved successfully",
  "data": {
    "user": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "+91 9876543210",
      "avatar": null,
      "role": "user",
      "isActive": true,
      "address": {},
      "createdAt": "2026-03-06T12:00:00.000Z",
      "updatedAt": "2026-03-06T12:00:00.000Z"
    },
    "subscription": null,
    "subscriptionPlan": null
  }
}
```

**Response (200) - With Active Subscription:**
```json
{
  "success": true,
  "message": "Profile retrieved successfully",
  "data": {
    "user": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "+91 9876543210",
      "avatar": null,
      "role": "user",
      "isActive": true,
      "currentSubscription": "507f1f77bcf86cd799439012",
      "address": {},
      "createdAt": "2026-03-06T12:00:00.000Z",
      "updatedAt": "2026-03-06T12:00:00.000Z"
    },
    "subscription": {
      "_id": "507f1f77bcf86cd799439012",
      "userId": "507f1f77bcf86cd799439011",
      "planId": "507f1f77bcf86cd799439013",
      "status": "active",
      "startDate": "2026-03-06T00:00:00.000Z",
      "endDate": "2026-04-05T23:59:59.999Z",
      "autoRenew": false,
      "createdAt": "2026-03-06T10:00:00.000Z",
      "updatedAt": "2026-03-06T10:00:00.000Z"
    },
    "subscriptionPlan": {
      "_id": "507f1f77bcf86cd799439013",
      "name": "plus",
      "displayName": "Plus Plan",
      "description": "Great for growing businesses",
      "price": 299,
      "currency": "INR",
      "documentsAllowed": 5,
      "durationDays": 30,
      "features": [
        "Download up to 5 unique documents",
        "Download same documents multiple times",
        "Email support",
        "Monthly reports"
      ],
      "isActive": true,
      "createdAt": "2026-03-06T00:00:00.000Z",
      "updatedAt": "2026-03-06T00:00:00.000Z"
    }
  }
}
```

---

### 4. Update Profile
**Endpoint:** `PUT /api/users/profile`  
**Auth:** Required (Bearer token)

**Request:**
```json
{
  "name": "Jane Doe",
  "phone": "+91 9876543211",
  "avatar": "https://example.com/avatar.jpg",
  "address": {
    "street": "123 Main St",
    "city": "Mumbai",
    "state": "Maharashtra",
    "zip": "400001",
    "country": "India"
  }
}
```

**Response (200) - With Active Subscription:**
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {
    "user": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "Jane Doe",
      "email": "john@example.com",
      "phone": "+91 9876543211",
      "avatar": "https://example.com/avatar.jpg",
      "role": "user",
      "isActive": true,
      "currentSubscription": "507f1f77bcf86cd799439012",
      "address": {
        "street": "123 Main St",
        "city": "Mumbai",
        "state": "Maharashtra",
        "zip": "400001",
        "country": "India"
      },
      "createdAt": "2026-03-06T12:00:00.000Z",
      "updatedAt": "2026-03-06T12:15:00.000Z"
    },
    "subscription": {
      "_id": "507f1f77bcf86cd799439012",
      "userId": "507f1f77bcf86cd799439011",
      "planId": "507f1f77bcf86cd799439013",
      "status": "active",
      "startDate": "2026-03-06T00:00:00.000Z",
      "endDate": "2026-04-05T23:59:59.999Z",
      "autoRenew": false,
      "createdAt": "2026-03-06T10:00:00.000Z",
      "updatedAt": "2026-03-06T10:00:00.000Z"
    },
    "subscriptionPlan": {
      "_id": "507f1f77bcf86cd799439013",
      "name": "plus",
      "displayName": "Plus Plan",
      "price": 299,
      "currency": "INR",
      "documentsAllowed": 5,
      "durationDays": 30,
      "features": [
        "Download up to 5 unique documents",
        "Download same documents multiple times",
        "Email support",
        "Monthly reports"
      ],
      "isActive": true
    }
  }
}
```

---

## Response Data Structure

### Login Response

The **login endpoint** returns a simplified subscription object:

```javascript
{
  "user": { ... },          // User basic info
  "subscription": {
    "isSubscribed": boolean,      // true/false
    "subscriptionName": string,   // e.g., "Plus Plan", null if not subscribed
    "expiresAt": Date             // Subscription expiry date, null if not subscribed
  },
  "accessToken": string,
  "refreshToken": string
}
```

### Profile Response

The **profile endpoints** return full subscription details:

```javascript
{
  "user": { ... },          // User basic info
  "subscription": {         // Full subscription object or null
    "_id": string,
    "userId": string,
    "planId": string,
    "status": "active|expired|cancelled",
    "startDate": Date,
    "endDate": Date,
    "autoRenew": boolean,
    "createdAt": Date,
    "updatedAt": Date
  },
  "subscriptionPlan": {     // Full plan object or null
    "_id": string,
    "name": "go|plus|pro",
    "displayName": string,
    "price": number,
    "currency": string,
    "documentsAllowed": number,
    "durationDays": number,
    "features": string[],
    "isActive": boolean,
    "createdAt": Date,
    "updatedAt": Date
  }
}
```

---

## API Endpoint Comparison

| Endpoint | Purpose | Subscription Detail | Use Case |
|----------|---------|-------------------|----------|
| POST /auth/login | Quick auth check | Simplified (name, expiry) | Show status on app load |
| GET /users/profile | Full profile data | Complete plan details | Display subscription page/settings |
| PUT /users/profile | Update profile | Complete plan details | After profile change |

---

### `user` Object
The user object containing basic user information:
- `_id`, `name`, `email`, `phone`, `avatar`, `role`, `isActive`
- `address` (street, city, state, zip, country)
- `currentSubscription` (ID of active subscription, if any)

### `subscription` Object - Login Response
Simplified object returned by login endpoint for quick status checks:
```javascript
{
  "isSubscribed": boolean,      // true if active subscription, false otherwise
  "subscriptionName": string,   // e.g., "Pro Plan", null if not subscribed
  "expiresAt": Date             // Expiry timestamp, null if not subscribed
}
```

### `subscription` Object - Profile Response (or null)
When user has an active subscription (returned by profile endpoints):
```javascript
{
  "_id": string,                    // Subscription ID
  "userId": string,                 // User ID
  "planId": string,                 // Plan ID (populated with full plan object)
  "status": "active|expired|cancelled",
  "startDate": Date,                // Subscription start
  "endDate": Date,                  // Subscription expiry
  "autoRenew": boolean,             // Auto-renewal flag
  "cancellationDate": Date,         // When cancelled (if applicable)
  "cancellationReason": string,     // Why cancelled
  "createdAt": Date,
  "updatedAt": Date
}
```

### `subscriptionPlan` Object - Profile Response (or null)
When user has an active subscription (returned by profile endpoints):
```javascript
{
  "_id": string,
  "name": "go|plus|pro",            // Plan identifier
  "displayName": string,            // User-friendly name
  "description": string,
  "price": number,                  // Price in INR
  "currency": string,               // "INR"
  "documentsAllowed": number,       // -1 = unlimited, otherwise number
  "durationDays": number,           // 30, etc.
  "features": string[],             // Array of feature descriptions
  "isActive": boolean,
  "createdAt": Date,
  "updatedAt": Date
}
```

---

## Frontend Usage Example

### After Login - Show Subscription Status
```javascript
const login = async (email, password) => {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  
  const data = await response.json();
  
  // Store tokens
  localStorage.setItem('accessToken', data.data.accessToken);
  localStorage.setItem('refreshToken', data.data.refreshToken);
  
  // Check subscription status
  if (data.data.subscription.isSubscribed) {
    console.log(`User has ${data.data.subscription.subscriptionName}`);
    console.log(`Expires: ${data.data.subscription.expiresAt}`);
  } else {
    console.log('User has no active subscription - show upgrade prompt');
  }
};
```

### Get Fresh Profile Data
```javascript
const getProfile = async () => {
  const token = localStorage.getItem('accessToken');
  const response = await fetch('/api/users/profile', {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  
  const data = await response.json();
  
  // Display subscription info
  if (data.data.subscriptionPlan) {
    displaySubscriptionCard({
      plan: data.data.subscriptionPlan.displayName,
      expiresAt: data.data.subscription.endDate,
      documentsAllowed: data.data.subscriptionPlan.documentsAllowed,
      features: data.data.subscriptionPlan.features
    });
  }
};
```

### Update Profile with Subscription Display
```javascript
const updateProfile = async (updates) => {
  const token = localStorage.getItem('accessToken');
  const response = await fetch('/api/users/profile', {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(updates)
  });
  
  const data = await response.json();
  
  // The response includes the latest subscription status
  refreshUIWithLatestData(data.data);
};
```

---

## Key Benefits

✅ **Single API Call** - No need for separate subscription status call  
✅ **Real-time Data** - Get expired subscriptions auto-detected  
✅ **Plan Details** - All plan information available immediately  
✅ **Better UX** - Show subscription status on home page/profile  
✅ **Quota Info** - `documentsAllowed` tells frontend download limits  
✅ **Expiry Tracking** - Know when to show renewal prompt  

---

## Error Responses

All endpoints return appropriate error codes:

```json
{
  "success": false,
  "message": "Error message",
  "error": "Detailed error"
}
```

Common errors:
- `401` - Unauthorized (missing/invalid token)
- `403` - Forbidden (account deactivated)
- `404` - User not found
- `500` - Server error

---

## Notes

1. **Expired Subscriptions** - Automatically marked as expired when accessed
2. **No Subscription** - Fields are `null` for new or non-subscribing users
3. **Frontend Caching** - Use this data to avoid multiple profile calls
4. **Refresh Logic** - Call profile endpoint periodically to check subscription status
5. **Plan Migration** - If plan changes, next login/profile call will reflect new plan

---

**Last Updated:** March 6, 2026  
**Version:** 1.1  
**Status:** ✅ Active
