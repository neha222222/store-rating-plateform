# Deployment Guide - Store Rating Platform

## Quick Deployment Steps

### Prerequisites
- GitHub account
- Vercel account (for frontend)
- Railway/Render account (for backend)
- Aiven/PlanetScale account (for cloud MySQL database)

## Database Setup (Choose One)

### Option A: Aiven (Recommended - Free tier available)
1. Sign up at [https://aiven.io](https://aiven.io)
2. Create a new MySQL service (free tier)
3. Copy the connection details:
   - Host
   - Port
   - Database name
   - Username
   - Password

### Option B: PlanetScale
1. Sign up at [https://planetscale.com](https://planetscale.com)
2. Create a new database
3. Get connection string from dashboard

### Option C: Railway MySQL
1. Sign up at [https://railway.app](https://railway.app)
2. Add MySQL service to your project
3. Copy connection details from Variables tab

## Backend Deployment (Railway)

### Deploy to Railway:
1. Push your code to GitHub first (see GitHub setup below)
2. Go to [https://railway.app](https://railway.app)
3. Click "New Project" → "Deploy from GitHub repo"
4. Select your repository
5. Choose the `backend` directory as root
6. Add environment variables:
   ```
   DB_HOST=your_db_host
   DB_USER=your_db_user
   DB_PASSWORD=your_db_password
   DB_NAME=your_db_name
   DB_PORT=your_db_port
   JWT_SECRET=generate_a_long_random_string
   CLIENT_URL=https://your-frontend.vercel.app
   PORT=5000
   ```
7. Deploy! Railway will auto-detect Node.js and install dependencies

### Alternative: Deploy to Render:
1. Go to [https://render.com](https://render.com)
2. New → Web Service → Connect GitHub
3. Select repository and `backend` directory
4. Build Command: `npm install`
5. Start Command: `npm start`
6. Add same environment variables as above

## Frontend Deployment (Vercel)

### Deploy to Vercel:
1. Go to [https://vercel.com](https://vercel.com)
2. Import Git Repository → Select your repo
3. Configure:
   - Framework Preset: Create React App
   - Root Directory: `frontend`
   - Build Command: `npm run build`
   - Output Directory: `build`
4. Add Environment Variable:
   ```
   REACT_APP_API_URL=https://your-backend-url.railway.app/api
   ```
5. Deploy!

## GitHub Repository Setup


# 1. In your local project:
cd /path/to/your/local/store-rating-platform

# 2. Add all files
git add .

# 3. Commit
git commit -m "Initial commit - Full Stack Store Rating Platform"

# 4. Add remote (replace YOUR_USERNAME)
git remote add origin https://github.com/YOUR_USERNAME/store-rating-platform.git

# 5. Push
git branch -M main
git push -u origin main
```

## Post-Deployment Steps

1. **Initialize Database**: 
   - The backend will auto-create tables on first run
   - Default admin: admin@storerating.com / Admin@123

2. **Update CORS**:
   - In backend env, set CLIENT_URL to your Vercel URL

3. **Test All Features**:
   - Admin login and management
   - User signup and rating
   - Store owner dashboard

## Environment Variables Reference

### Backend (.env)
```env
# Database
DB_HOST=xxx.aivencloud.com
DB_USER=avnadmin
DB_PASSWORD=xxx
DB_NAME=defaultdb
DB_PORT=23456

# Server
PORT=5000

# Security
JWT_SECRET=your_very_long_random_string_here
JWT_EXPIRE=7d

# CORS
CLIENT_URL=https://your-app.vercel.app
```

### Frontend (.env)
```env
REACT_APP_API_URL=https://your-backend.railway.app/api
```

## Important Notes

1. **Database SSL**: For production databases, you may need to enable SSL
2. **CORS**: Ensure CLIENT_URL matches your frontend URL exactly
3. **Secrets**: Use strong, unique values for JWT_SECRET
4. **Monitoring**: Set up error tracking (Sentry) for production
5. **Backups**: Enable automatic database backups

## Troubleshooting

### Backend not connecting to database?
- Check firewall rules in database provider
- Verify SSL settings
- Check connection string format

### CORS errors?
- Verify CLIENT_URL in backend env
- Check if trailing slash matters

### Frontend can't reach backend?
- Verify REACT_APP_API_URL
- Check if backend is running
- Look for HTTPS/HTTP mismatch

## Success Checklist
- [ ] Database is accessible
- [ ] Backend API responds at /api/health
- [ ] Frontend loads without errors
- [ ] Login works with default admin
- [ ] Users can sign up
- [ ] Ratings can be submitted

## Support
If you encounter issues, check:
1. Railway/Vercel logs
2. Browser console for errors
3. Network tab for API calls
