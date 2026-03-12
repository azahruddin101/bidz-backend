# Deployment Guide

## Pre-Deployment Checklist

### 1. Environment Configuration
- [ ] Update `JWT_SECRET` and `JWT_REFRESH_SECRET` with strong, unique values
- [ ] Set `NODE_ENV=production`
- [ ] Configure `MONGO_URI` with production MongoDB connection string
- [ ] Update `PORT` if needed
- [ ] Configure email credentials for account deletion verification

### 2. Security
- [ ] Enable HTTPS/SSL
- [ ] Add rate limiting middleware
- [ ] Set up CORS properly for your domain
- [ ] Enable request body size limits
- [ ] Add helmet.js for security headers
- [ ] Implement request logging

### 3. Database
- [ ] Create production MongoDB database
- [ ] Set up automated backups
- [ ] Create indexes for frequently queried fields
- [ ] Test database connection string

### 4. Testing
- [ ] Run all API tests
- [ ] Test authentication flow
- [ ] Test user management endpoints
- [ ] Test profile endpoints
- [ ] Verify error handling

## Deployment Steps

### Option 1: Deploy to Heroku

1. **Install Heroku CLI**
   ```bash
   npm install -g heroku
   heroku login
   ```

2. **Create Heroku App**
   ```bash
   heroku create your-app-name
   ```

3. **Set Environment Variables**
   ```bash
   heroku config:set NODE_ENV=production
   heroku config:set JWT_SECRET=your_production_secret
   heroku config:set MONGO_URI=your_mongodb_connection_string
   heroku config:set PORT=5000
   ```

4. **Deploy**
   ```bash
   git push heroku main
   ```

5. **Check Logs**
   ```bash
   heroku logs --tail
   ```

### Option 2: Deploy to AWS EC2

1. **Connect to EC2 Instance**
   ```bash
   ssh -i your-key.pem ec2-user@your-instance-ip
   ```

2. **Install Node.js**
   ```bash
   curl -sL https://rpm.nodesource.com/setup_16.x | sudo bash -
   sudo yum install nodejs
   ```

3. **Clone Repository**
   ```bash
   git clone your-repo-url
   cd Backend
   ```

4. **Install Dependencies**
   ```bash
   npm install
   ```

5. **Create .env File**
   ```bash
   cp .env.example .env
   # Edit .env with production values
   nano .env
   ```

6. **Install PM2 for Process Management**
   ```bash
   sudo npm install -g pm2
   ```

7. **Start Application**
   ```bash
   pm2 start src/server.js --name "bidz-api"
   pm2 save
   pm2 startup
   ```

8. **Set Up Nginx Reverse Proxy**
   ```bash
   sudo yum install nginx
   sudo systemctl start nginx
   ```

   Create `/etc/nginx/conf.d/bidz-api.conf`:
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;

       location / {
           proxy_pass http://localhost:5000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

   Reload Nginx:
   ```bash
   sudo systemctl reload nginx
   ```

9. **Enable HTTPS with Let's Encrypt**
   ```bash
   sudo yum install certbot python2-certbot-nginx
   sudo certbot certonly --nginx -d your-domain.com
   ```

### Option 3: Deploy to Docker

1. **Create Dockerfile**
   ```dockerfile
   FROM node:16-alpine

   WORKDIR /app

   COPY package*.json ./
   RUN npm ci --only=production

   COPY . .

   EXPOSE 5000

   CMD ["node", "src/server.js"]
   ```

2. **Create docker-compose.yml**
   ```yaml
   version: '3.8'
   services:
     api:
       build: .
       ports:
         - "5000:5000"
       environment:
         NODE_ENV: production
         MONGO_URI: mongodb://mongo:27017/bidz-db
         JWT_SECRET: ${JWT_SECRET}
       depends_on:
         - mongo

     mongo:
       image: mongo:5.0
       volumes:
         - mongo_data:/data/db
       environment:
         MONGO_INITDB_ROOT_USERNAME: root
         MONGO_INITDB_ROOT_PASSWORD: ${MONGO_PASSWORD}

   volumes:
     mongo_data:
   ```

3. **Build and Run**
   ```bash
   docker-compose up -d
   ```

## Post-Deployment

1. **Monitor Application**
   - Set up error logging (Sentry, LogRocket)
   - Monitor server performance
   - Set up alerts for crashes

2. **Database Maintenance**
   - Schedule regular backups
   - Monitor database performance
   - Archive old logs

3. **Update Dependencies**
   - Regularly check for security updates
   - Keep Node.js and npm updated
   - Review dependabot alerts

4. **Scaling**
   - Monitor CPU and memory usage
   - Consider load balancing for multiple instances
   - Use caching (Redis) for frequently accessed data

## Performance Optimization

### 1. Add Caching
```bash
npm install redis
```

### 2. Add Rate Limiting
```bash
npm install express-rate-limit
```

### 3. Add Compression
```bash
npm install compression
```

### 4. Add Security Headers
```bash
npm install helmet
```

Update `src/server.js`:
```javascript
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');

app.use(helmet());
app.use(compression());

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
});
app.use('/api/', limiter);
```

## Monitoring & Logging

### 1. Set Up Logging
```bash
npm install winston
```

### 2. Monitor Errors
- Configure Sentry for error tracking
- Set up email alerts for critical errors
- Monitor PM2 logs

### 3. APM (Application Performance Monitoring)
- Use New Relic or DataDog
- Monitor API response times
- Track database query performance

## Troubleshooting

### Application Won't Start
```bash
# Check logs
pm2 logs bidz-api

# Check port availability
sudo lsof -i :5000

# Check environment variables
echo $NODE_ENV
```

### Database Connection Issues
```bash
# Test MongoDB connection
mongosh "mongodb://connection_string"

# Check MongoDB status
sudo systemctl status mongod
```

### High Memory Usage
```bash
# Check memory usage
pm2 monit

# Check for memory leaks
# Use clinic.js or node-inspect
```

## Rollback Procedure

If deployment fails:
```bash
# With Heroku
heroku rollback

# With PM2
pm2 restart bidz-api
pm2 logs bidz-api
```

## Maintenance Windows

Schedule regular maintenance:
- Database backups: Daily at 2 AM
- Security updates: First Sunday of each month
- Performance optimization: Quarterly

---

For more information, see the main [README.md](../README.md)
