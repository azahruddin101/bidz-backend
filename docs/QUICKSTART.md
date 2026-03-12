# Quick Start Guide

Get your Bidz API running in minutes!

## Step 1: Install Dependencies

```bash
cd Backend
npm install
```

## Step 2: Configure Environment

The `.env` file is already set up with development defaults. For production, update these values:

```env
MONGO_URI=mongodb://localhost:27017/bidz-db
JWT_SECRET=your_strong_secret_key
JWT_REFRESH_SECRET=your_strong_refresh_secret
```

## Step 3: Start MongoDB

Make sure MongoDB is running:

```bash
# On Windows (if installed via Chocolatey)
mongod

# On macOS (if installed via Homebrew)
brew services start mongodb-community

# On Linux
sudo systemctl start mongod
```

## Step 4: Run the Server

**Development mode (with auto-reload on changes):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

You should see:
```
╔═══════════════════════════════════════════╗
║   Bidz Backend Server is Running          ║
║   Port: 5000                              ║
║   Environment: development                ║
║   API Docs: http://localhost:5000/api-docs║
╚═══════════════════════════════════════════╝
```

## Step 5: Test the API

### Using Swagger UI
Open [http://localhost:5000/api-docs](http://localhost:5000/api-docs) in your browser to test all endpoints interactively.

### Using cURL

**Register a user:**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "confirmPassword": "password123"
  }'
```

**Login:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Using Postman

1. Import the Swagger documentation:
   - Open Postman
   - Click "Import"
   - Enter: `http://localhost:5000/api-docs/swagger.json`

2. Or manually create requests:
   - **Service:** Enter `http://localhost:5000/api/auth/login`
   - **Method:** POST
   - **Body (JSON):**
     ```json
     {
       "email": "john@example.com",
       "password": "password123"
     }
     ```

## Common Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `POST /api/auth/create-admin` - Create admin account (admin only)

### Users
- `GET /api/users` - Get all users (with filters)
- `DELETE /api/users/:userId` - Delete user (admin)
- `PATCH /api/users/:userId/disable` - Disable user (isActive=false)
- `PATCH /api/users/:userId/enable` - Enable user (isActive=true)
- `DELETE /api/users/account/delete` - Delete own account
- `GET /api/users/deleted` - Get deleted users (admin)

### Profiles
- `POST /api/profiles` - Create profile
- `GET /api/profiles/me` - Get your profile
- `PATCH /api/profiles` - Update your profile
- `DELETE /api/profiles` - Delete your profile
- `GET /api/profiles/:userId` - Get user profile (admin)

## Troubleshooting

### Port 5000 already in use
```bash
# Kill the process using port 5000 (Windows)
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# (macOS/Linux)
lsof -i :5000
kill -9 <PID>
```

### MongoDB connection failed
- Make sure MongoDB is running
- Check MONGO_URI in .env
- Verify MongoDB is accessible

### Issues with dependencies
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

## Next Steps

1. **Read the docs:**
   - [API Documentation](docs/API.md)
   - [Deployment Guide](docs/DEPLOYMENT.md)
   - [README.md](README.md)

2. **Configure for your needs:**
   - Update JWT secrets
   - Configure email service
   - Set up CORS for your frontend

3. **Deploy:**
   - Follow the [Deployment Guide](docs/DEPLOYMENT.md)
   - Choose your platform (Heroku, AWS, Docker, etc.)

4. **Monitor & Maintain:**
   - Set up logging
   - Monitor error rates
   - Keep dependencies updated

## API Authentication

After login, you'll receive an `accessToken`. Use it in all authenticated requests:

```bash
curl -X GET http://localhost:5000/api/users \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN_HERE"
```

Replace `YOUR_ACCESS_TOKEN_HERE` with the token from login response.

## Project Structure

```
Backend/
├── src/
│   ├── config/          # Configuration files (DB, Swagger)
│   ├── controllers/     # Business logic for endpoints
│   ├── middleware/      # Auth, validation, error handling
│   ├── models/          # Mongoose schemas
│   ├── routes/          # API route definitions
│   ├── utils/           # Utility functions (JWT, constants)
│   ├── validators/      # Joi validation schemas
│   └── server.js        # Main entry point
├── docs/                # API and deployment documentation
├── .env                 # Environment variables
├── package.json         # Dependencies
└── README.md            # Full documentation
```

## Support

For detailed documentation, see:
- [Complete API Reference](docs/API.md)
- [Deployment Instructions](docs/DEPLOYMENT.md)
- [Main README](README.md)
