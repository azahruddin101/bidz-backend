# Subscription Feature Documentation

## Overview

The Bidz subscription system enables users to purchase subscription plans for accessing PDF document generation. Three tiers are available: **Go** (1 document), **Plus** (5 documents), and **Pro** (unlimited documents). Admin users can manage subscription plans and view statistics.

---

## Architecture

### Database Models

#### 1. **SubscriptionPlan**
Defines available subscription plans.

```javascript
{
  name: 'go' | 'plus' | 'pro',
  displayName: String,
  description: String,
  price: Number,
  currency: String (default: 'INR'),
  documentsAllowed: Number (-1 = unlimited),
  durationDays: Number (default: 30),
  features: [String],
  isActive: Boolean
}
```

#### 2. **Subscription**
User's active subscription record.

```javascript
{
  userId: ObjectId (ref: User),
  planId: ObjectId (ref: SubscriptionPlan),
  status: 'active' | 'expired' | 'cancelled',
  startDate: Date,
  endDate: Date,
  paymentId: ObjectId (ref: Payment),
  autoRenew: Boolean,
  cancellationDate: Date,
  cancellationReason: String
}
```

#### 3. **Payment**
Razorpay payment records.

```javascript
{
  userId: ObjectId (ref: User),
  planId: ObjectId (ref: SubscriptionPlan),
  amount: Number,
  currency: String,
  razorpayOrderId: String (unique),
  razorpayPaymentId: String,
  razorpaySignature: String,
  status: 'pending' | 'created' | 'authorized' | 'succeeded' | 'failed' | 'cancelled',
  paymentMethod: String,
  receiptId: String,
  failureReason: String
}
```

#### 4. **DocumentDownload**
Track document downloads for quota enforcement.

```javascript
{
  userId: ObjectId (ref: User),
  subscriptionId: ObjectId (ref: Subscription),
  documentTemplate: String,
  downloadedAt: Date,
  filePath: String
}
```

---

## API Endpoints

### Public Endpoints

#### Get All Available Plans
```
GET /api/subscriptions/plans
```

**Response:**
```json
{
  "success": true,
  "message": "Plans fetched successfully",
  "data": [
    {
      "_id": "...",
      "name": "go",
      "displayName": "Go Plan",
      "price": 99,
      "documentsAllowed": 1,
      "features": ["Download 1 unique document", "..."]
    }
  ]
}
```

---

### User Endpoints (Authenticated)

#### Get Current Subscription
```
GET /api/subscriptions/current
Authorization: Bearer {token}
```

#### Get Subscription History
```
GET /api/subscriptions/history?page=1&limit=10
Authorization: Bearer {token}
```

#### Get Download Quota
```
GET /api/subscriptions/quota
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "message": "Download quota fetched successfully",
  "data": {
    "planName": "Plus Plan",
    "totalAllowed": 5,
    "downloaded": ["template_1", "template_2"],
    "remaining": 3,
    "subscriptionEndsAt": "2026-04-06T12:00:00.000Z"
  }
}
```

#### Check Download Eligibility
```
POST /api/subscriptions/check-eligibility
Authorization: Bearer {token}
Content-Type: application/json

{
  "documentTemplate": "non_blacklist_1"
}
```

#### Cancel Subscription
```
DELETE /api/subscriptions/cancel
Authorization: Bearer {token}
Content-Type: application/json

{
  "reason": "No longer needed" (optional)
}
```

---

### Payment Endpoints (Authenticated)

#### Create Razorpay Order
```
POST /api/payments/create-order
Authorization: Bearer {token}
Content-Type: application/json

{
  "planId": "507f1f77bcf86cd799439011"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Order created successfully",
  "data": {
    "orderId": "order_123456789",
    "amount": 99,
    "currency": "INR",
    "planName": "Go Plan",
    "paymentId": "507f1f77bcf86cd799439012"
  }
}
```

#### Verify Payment
```
POST /api/payments/verify
Authorization: Bearer {token}
Content-Type: application/json

{
  "razorpayOrderId": "order_123456789",
  "razorpayPaymentId": "pay_123456789",
  "razorpaySignature": "signature_hash"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Payment verified successfully. Subscription activated.",
  "data": {
    "subscription": { ... },
    "payment": { ... }
  }
}
```

#### Get Payment History
```
GET /api/payments/history?page=1&limit=10
Authorization: Bearer {token}
```

#### Get Payment Details
```
GET /api/payments/{paymentId}
Authorization: Bearer {token}
```

---

### Admin Endpoints (Admin Only)

#### Create Subscription Plan
```
POST /api/admin/plans
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "go",
  "displayName": "Go Plan",
  "description": "Perfect for getting started",
  "price": 99,
  "currency": "INR",
  "documentsAllowed": 1,
  "durationDays": 30,
  "features": ["Download 1 document", "..."]
}
```

#### Get All Plans
```
GET /api/admin/plans?isActive=true
Authorization: Bearer {token}
```

#### Get Plan Details
```
GET /api/admin/plans/{planId}
Authorization: Bearer {token}
```

#### Update Plan
```
PUT /api/admin/plans/{planId}
Authorization: Bearer {token}
Content-Type: application/json

{
  "price": 129,
  "displayName": "Updated Go Plan"
}
```

#### Delete (Deactivate) Plan
```
DELETE /api/admin/plans/{planId}
Authorization: Bearer {token}
```

#### Get Subscription Statistics
```
GET /api/admin/statistics
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "message": "Subscription statistics fetched successfully",
  "data": {
    "byPlan": {
      "go": {
        "planName": "Go Plan",
        "price": 99,
        "active": 5,
        "expired": 2,
        "cancelled": 1,
        "totalRevenue": 495,
        "totalSubscriptions": 8
      },
      "plus": { ... },
      "pro": { ... }
    },
    "overall": {
      "totalActiveUsers": 15,
      "totalRevenue": 2500,
      "totalPayments": 25
    }
  }
}
```

#### Manage User Subscription
```
PUT /api/admin/subscriptions/{userId}
Authorization: Bearer {token}
Content-Type: application/json

{
  "action": "extend",
  "daysToAdd": 30
}
```

Or to cancel:
```json
{
  "action": "cancel",
  "reason": "Admin cancelled for support"
}
```

---

## Frontend Integration Guide

### 1. Display Available Plans
```javascript
// Fetch available plans
const response = await fetch('/api/subscriptions/plans');
const { data: plans } = await response.json();
```

### 2. Initiate Payment
```javascript
// Step 1: Create order
const orderResponse = await fetch('/api/payments/create-order', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ planId: plan._id })
});
const { data: order } = await orderResponse.json();

// Step 2: Open Razorpay checkout
const options = {
  key: 'YOUR_RAZORPAY_KEY_ID',
  amount: order.amount * 100,
  currency: order.currency,
  order_id: order.orderId,
  handler: function (response) {
    // Step 3: Verify payment
    fetch('/api/payments/verify', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        razorpayOrderId: response.razorpay_order_id,
        razorpayPaymentId: response.razorpay_payment_id,
        razorpaySignature: response.razorpay_signature
      })
    });
  }
};
const rzp = new Razorpay(options);
rzp.open();
```

### 3. Check Download Eligibility
```javascript
// Before allowing document download
const response = await fetch('/api/subscriptions/check-eligibility', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ documentTemplate: 'non_blacklist_1' })
});
const { eligible } = await response.json();
```

---

## Setup Instructions

### 1. Install Dependencies
```bash
npm install razorpay
```

### 2. Update Environment Variables
Copy `.env.example` to `.env` and add Razorpay credentials:

```dotenv
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
```

**Get credentials from:** https://dashboard.razorpay.com/app/keys

### 3. Seed Default Plans
```bash
npm run seed-subscriptions
# or
node src/seeds/seedSubscriptionPlans.js
```

Add to `package.json`:
```json
"scripts": {
  "seed-subscriptions": "node src/seeds/seedSubscriptionPlans.js"
}
```

### 4. Update PDF Routes
PDF download endpoints now require authentication and check subscription status automatically.

---

## Subscription Flow

```
┌─────────────────┐
│  User Browsing  │
│   Plans Page    │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Create Order    │ ◄──────── Call /api/payments/create-order
│ (Backend)       │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Razorpay UI    │◄──────── Open payment gateway
│  Payment Form   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Payment Success │ ───────► Verify payment signature
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Activate        │ ───────► Create Subscription
│ Subscription    │          Update User.currentSubscription
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ User Can Now    │
│ Download Docs   │
└─────────────────┘
```

---

## Download Quota System

### Plan-based Limits

| Plan   | Documents Allowed | Cost  | Best For |
|--------|------------------|-------|----------|
| **Go** | 1                 | ₹99   | Trial users |
| **Plus**| 5                 | ₹299  | Regular users |
| **Pro** | Unlimited         | ₹999  | Power users |

### Quota Tracking

Each subscription tracks downloaded document templates:
- Users can download the **same document multiple times**
- Each unique template counts toward quota
- **Quota resets** when subscription expires

Example:
- User on "Plus" plan (5 documents limit)
- Downloads: `non_blacklist_1` (counts as 1)
- Downloads again: `non_blacklist_1` (still 1 count)
- Downloads: `make_in_india_1` (counts as 2 total)
- Can still download 3 more unique documents

---

## Security Considerations

### 1. Payment Verification
Razorpay signature is verified on the backend using:
```javascript
const hash = crypto
  .createHmac('sha256', RAZORPAY_KEY_SECRET)
  .update(`${orderId}|${paymentId}`)
  .digest('hex');
```

### 2. Subscription Authorization
All sensitive endpoints require JWT authentication and role verification.

### 3. Expired Subscription Check
Expired subscriptions are automatically detected and marked as expired when accessed.

---

## Admin Dashboard Features

Admins can:
- Create/Update/Delete subscription plans
- Manage document limits and pricing
- View real-time subscription statistics
- Extend user subscriptions (support)
- Cancel user subscriptions (with reason)
- Track revenue by plan

---

## Error Handling

Common error responses:

### No Active Subscription
```json
{
  "success": false,
  "message": "No active subscription found. Please purchase a subscription."
}
```

### Subscription Expired
```json
{
  "success": false,
  "message": "Your subscription has expired. Please renew to continue downloading."
}
```

### Download Limit Reached
```json
{
  "success": false,
  "message": "You have reached your download limit (5 documents). Upgrade your plan to download more."
}
```

### Invalid Payment Signature
```json
{
  "success": false,
  "message": "Invalid payment signature. Payment verification failed."
}
```

---

## Testing with Dummy Credentials

Razorpay provides test credentials for development:

**Test Key ID:** `rzp_test_1DP5gbNptzeJ5K`
**Test Secret:** `w2jkvLP0tDjnRvk5s7z9m1x2c3v4b5n6`

### Test Payment Methods
- **Card:** 4111 1111 1111 1111 (any CVC, any expiry)
- **Status:** All test payments are captured as SUCCESS

Learn more: https://razorpay.com/docs/payments/payments-gateway/test-payment-methods/

---

## Troubleshooting

### "Invalid or inactive plan"
- Ensure plan exists and `isActive: true`
- Verify plan ID from database

### "User already has an active subscription"
- Check if subscription is still valid
- Cancel existing subscription first

### Signature verification failed
- Verify `RAZORPAY_KEY_SECRET` in `.env`
- Check order and payment IDs are from same payment

### Subscription not appearing
- Verify payment status is "succeeded"
- Check user's `currentSubscription` in User model

---

## API Documentation

Full API documentation is available at: `/api-docs`

All endpoints are documented with:
- Request/Response schemas
- Required parameters
- Authentication requirements
- Example responses

---

## Support

For issues or questions:
1. Check error messages in API responses
2. Review logs in console/server
3. Verify Razorpay dashboard for payment status
4. Check MongoDB for subscription records
