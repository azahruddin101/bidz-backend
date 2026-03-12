# Contact Form API Documentation

## Overview
The Contact Form API provides endpoints for users to submit contact requests and for admins to manage those submissions. It includes email notifications using Nodemailer.

## Features
- ✅ Public contact form submission
- ✅ Email notification to admin on new submission
- ✅ Acknowledgment email sent to user
- ✅ Admin panel to view/manage submissions
- ✅ Filter by status (new, read, responded)
- ✅ Search functionality
- ✅ Statistics and analytics
- ✅ Soft delete functionality
- ✅ Pagination support

## Setup

### 1. Environment Variables
Add the following to your `.env` file:

```env
# Email Configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_password
EMAIL_FROM_NAME=Bidz Support
CONTACT_EMAIL=admin@bidz.com
```

**Gmail Setup:**
1. Enable 2-factor authentication on your Gmail account
2. Generate an App Password: Google Account → Security → 2-Step Verification → App passwords
3. Use the generated app password in `EMAIL_PASSWORD`

### 2. Database
No additional setup required. The Contact model will be automatically created.

## API Endpoints

### Public Endpoints

#### Submit Contact Form
```http
POST /api/contact/submit
Content-Type: application/json

{
  "companyName": "Example Corp",
  "email": "contact@example.com",
  "mobile": "+91 98765 43210",
  "message": "I need help with..."
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Thank you for contacting us! We will get back to you soon.",
  "data": {
    "id": "65f7a8b9c1d2e3f4g5h6i7j8",
    "companyName": "Example Corp",
    "email": "contact@example.com",
    "createdAt": "2026-03-06T10:30:00.000Z"
  }
}
```

### Admin Endpoints (Require Authentication)

All admin endpoints require:
- Bearer token in Authorization header
- Admin role

#### Get All Contact Submissions
```http
GET /api/contact/admin/submissions?page=1&limit=10&status=new&search=example
Authorization: Bearer <admin_token>
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `status` (optional): Filter by status (new/read/responded)
- `search` (optional): Search in companyName, email, mobile, or message
- `sortBy` (optional): Field to sort by (default: createdAt)
- `sortOrder` (optional): asc or desc (default: desc)

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "_id": "65f7a8b9c1d2e3f4g5h6i7j8",
      "companyName": "Example Corp",
      "email": "contact@example.com",
      "mobile": "+91 98765 43210",
      "message": "I need help with...",
      "status": "new",
      "isDeleted": false,
      "createdAt": "2026-03-06T10:30:00.000Z",
      "updatedAt": "2026-03-06T10:30:00.000Z"
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "totalItems": 47,
    "itemsPerPage": 10
  },
  "stats": {
    "new": 15,
    "read": 20,
    "responded": 12,
    "total": 47
  }
}
```

#### Get Contact Submission by ID
```http
GET /api/contact/admin/submissions/:id
Authorization: Bearer <admin_token>
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "65f7a8b9c1d2e3f4g5h6i7j8",
    "companyName": "Example Corp",
    "email": "contact@example.com",
    "mobile": "+91 98765 43210",
    "message": "I need help with...",
    "status": "read",
    "isDeleted": false,
    "createdAt": "2026-03-06T10:30:00.000Z",
    "updatedAt": "2026-03-06T10:35:00.000Z"
  }
}
```

**Note:** Automatically marks submission as "read" if status was "new"

#### Update Contact Status
```http
PATCH /api/contact/admin/submissions/:id/status
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "status": "responded"
}
```

**Valid Status Values:**
- `new` - Unread submission
- `read` - Admin has viewed
- `responded` - Admin has responded to user

**Response (200):**
```json
{
  "success": true,
  "message": "Contact status updated successfully",
  "data": {
    "_id": "65f7a8b9c1d2e3f4g5h6i7j8",
    "status": "responded",
    ...
  }
}
```

#### Delete Contact Submission
```http
DELETE /api/contact/admin/submissions/:id
Authorization: Bearer <admin_token>
```

**Response (200):**
```json
{
  "success": true,
  "message": "Contact submission deleted successfully"
}
```

**Note:** Performs soft delete (sets `isDeleted: true`)

#### Get Contact Statistics
```http
GET /api/contact/admin/stats?days=30
Authorization: Bearer <admin_token>
```

**Query Parameters:**
- `days` (optional): Number of days to include in stats (default: 30)

**Response (200):**
```json
{
  "success": true,
  "data": {
    "statusBreakdown": {
      "new": 15,
      "read": 20,
      "responded": 12,
      "total": 47
    },
    "recentSubmissions": 23,
    "timeSeriesData": [
      {
        "date": "2026-02-05",
        "count": 2
      },
      {
        "date": "2026-02-06",
        "count": 5
      }
    ],
    "period": "30 days"
  }
}
```

## Email Notifications

### Admin Notification Email
When a user submits the contact form, an email is sent to the admin email (configured in `CONTACT_EMAIL`).

**Subject:** New Contact Form Submission - [Company Name]

**Content:**
- Company Name
- Email Address
- Mobile Number
- Message
- Submission timestamp

### User Acknowledgment Email
After submission, the user receives an automatic acknowledgment email.

**Subject:** We received your message - Bidz

**Content:**
- Thank you message
- Copy of their submitted message
- Expected response time (24-48 hours)
- Contact information

## Error Handling

### Common Error Responses

**400 Bad Request:**
```json
{
  "success": false,
  "message": "Please provide all required fields: companyName, email, mobile, message"
}
```

**401 Unauthorized:**
```json
{
  "success": false,
  "message": "No authentication token provided"
}
```

**403 Forbidden:**
```json
{
  "success": false,
  "message": "Insufficient permissions"
}
```

**404 Not Found:**
```json
{
  "success": false,
  "message": "Contact submission not found"
}
```

**500 Server Error:**
```json
{
  "success": false,
  "message": "Failed to submit contact form. Please try again later.",
  "error": "Error details (only in development)"
}
```

## Testing

### Using cURL

**Submit Contact Form:**
```bash
curl -X POST http://localhost:5000/api/contact/submit \
  -H "Content-Type: application/json" \
  -d '{
    "companyName": "Test Company",
    "email": "test@example.com",
    "mobile": "+91 9876543210",
    "message": "This is a test message"
  }'
```

**Get All Submissions (Admin):**
```bash
curl -X GET "http://localhost:5000/api/contact/admin/submissions?page=1&limit=10" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

### Using Postman/Thunder Client

1. **Public Endpoint** - No authentication required
   - URL: `POST http://localhost:5000/api/contact/submit`
   - Body: Raw JSON with required fields

2. **Admin Endpoints** - Require admin authentication
   - First login as admin to get token
   - Add header: `Authorization: Bearer <token>`
   - Access admin endpoints

## Database Schema

```javascript
{
  companyName: String (required),
  email: String (required, validated),
  mobile: String (required),
  message: String (required),
  status: String (enum: ['new', 'read', 'responded'], default: 'new'),
  isDeleted: Boolean (default: false),
  timestamps: true (createdAt, updatedAt)
}
```

**Indexes:**
- `createdAt` (descending) - For time-based queries
- `status` - For filtering by status

## Frontend Integration Example

```javascript
// Submit contact form
const submitContactForm = async (formData) => {
  try {
    const response = await fetch('http://localhost:5000/api/contact/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        companyName: formData.companyName,
        email: formData.email,
        mobile: formData.mobile,
        message: formData.message,
      }),
    });

    const data = await response.json();
    
    if (data.success) {
      console.log('Form submitted successfully!');
      // Show success message to user
    } else {
      console.error('Error:', data.message);
      // Show error message to user
    }
  } catch (error) {
    console.error('Network error:', error);
  }
};

// Admin: Get all submissions
const getContactSubmissions = async (token, filters = {}) => {
  try {
    const queryParams = new URLSearchParams(filters).toString();
    const response = await fetch(
      `http://localhost:5000/api/contact/admin/submissions?${queryParams}`,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching submissions:', error);
  }
};
```

## Security Considerations

1. **Rate Limiting**: Consider implementing rate limiting on the public submission endpoint to prevent spam
2. **Input Validation**: All inputs are validated for required fields and email format
3. **Authorization**: Admin endpoints require authentication and admin role
4. **Soft Delete**: Submissions are soft-deleted to maintain data integrity
5. **CORS**: Configure CORS properly in production

## Troubleshooting

### Emails Not Sending

1. **Check Gmail Settings:**
   - 2-factor authentication enabled
   - App password generated correctly
   - "Less secure app access" is NOT recommended (use app passwords)

2. **Check Environment Variables:**
   - `EMAIL_USER` and `EMAIL_PASSWORD` are set correctly
   - `CONTACT_EMAIL` is configured

3. **Check Logs:**
   - Server logs will show email sending errors
   - Look for "Failed to send contact email" or "Failed to send acknowledgment email"

4. **Test Connection:**
   ```javascript
   const nodemailer = require('nodemailer');
   const transporter = nodemailer.createTransporter({
     host: 'smtp.gmail.com',
     port: 587,
     auth: {
       user: process.env.EMAIL_USER,
       pass: process.env.EMAIL_PASSWORD,
     },
   });
   
   transporter.verify((error, success) => {
     if (error) {
       console.log('Email config error:', error);
     } else {
       console.log('Server is ready to send emails');
     }
   });
   ```

### Common Issues

**Issue:** "Invalid or expired token"
**Solution:** Login as admin and use the fresh token

**Issue:** "Insufficient permissions"
**Solution:** Ensure the user has admin role

**Issue:** Submissions not appearing
**Solution:** Check `isDeleted` field, use proper query filters

## API Documentation

Full API documentation is available at: `http://localhost:5000/api-docs`

The Swagger documentation includes:
- All endpoints with request/response examples
- Authentication requirements
- Parameter descriptions
- Try-it-out functionality

## Support

For issues or questions:
- Email: support@gemepulse.com
- Phone: +91 98765 43210
- Location: Lucknow, Uttar Pradesh, India
