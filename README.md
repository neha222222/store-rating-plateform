# Store Rating Platform

A full-stack web application for rating stores with role-based access control.

## Features

### User Roles
1. **System Administrator**
   - Add new stores, users, and admin users
   - View dashboard with statistics
   - Manage all users and stores
   - Apply filters and sorting on listings

2. **Normal User**
   - Sign up and login
   - Browse and search stores
   - Submit ratings (1-5 stars)
   - View and modify own ratings
   - Update password

3. **Store Owner**
   - View dashboard with store statistics
   - See list of users who rated their store
   - View average rating
   - Update password

## Tech Stack

- **Backend**: Express.js, Node.js
- **Database**: MySQL
- **Frontend**: React.js, Material-UI
- **Authentication**: JWT

## Prerequisites

- Node.js (v14 or higher)
- MySQL (v5.7 or higher)
- npm or yarn

## Installation & Setup

### 1. Database Setup

Make sure MySQL is installed and running on your system. The application will automatically create the database and tables on first run.

### 2. Backend Setup

```bash
cd backend

# Create .env file
cp .env.example .env

# Edit .env file with your database credentials
# Default values:
# DB_HOST=localhost
# DB_USER=root
# DB_PASSWORD=
# DB_NAME=store_rating_db
# DB_PORT=3306
# PORT=5000
# JWT_SECRET=your_super_secret_key_change_this_in_production_2024
# CLIENT_URL=http://localhost:3000

# Install dependencies
npm install

# Start the server
npm run dev
```

The backend will run on http://localhost:5000

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start the React app
npm start
```

The frontend will run on http://localhost:3000

## Default Admin Credentials

On first run, a default admin account is created:
- **Email**: admin@storerating.com
- **Password**: Admin@123

## API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/update-password` - Update password

### Users (Admin only)
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `POST /api/users` - Create new user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user
- `GET /api/users/dashboard` - Get dashboard stats

### Stores
- `GET /api/stores` - Get all stores
- `GET /api/stores/:id` - Get store by ID
- `POST /api/stores` - Create store (Admin)
- `PUT /api/stores/:id` - Update store (Admin)
- `DELETE /api/stores/:id` - Delete store (Admin)
- `GET /api/stores/dashboard` - Store owner dashboard

### Ratings
- `POST /api/ratings/store/:store_id` - Submit rating
- `GET /api/ratings/store/:store_id/user` - Get user's rating
- `DELETE /api/ratings/store/:store_id` - Delete rating
- `GET /api/ratings/store/:store_id` - Get store ratings
- `GET /api/ratings/user` - Get user's all ratings

## Form Validations

- **Name**: 20-60 characters
- **Address**: Max 400 characters
- **Password**: 8-16 characters, at least 1 uppercase letter and 1 special character
- **Email**: Standard email validation
- **Rating**: 1-5 stars

## Features Implemented

User authentication with JWT
Role-based access control
User registration and login
Password update functionality
Store management (CRUD)
User management (CRUD)
Rating system (1-5 stars)
Search and filter functionality
Sorting (ascending/descending)
Admin dashboard with statistics
Store owner dashboard
Responsive design with Material-UI
Form validations
Error handling
Database relationships and constraints

## Project Structure

```
store-rating-platform/
├── backend/
│   ├── config/
│   │   ├── config.js
│   │   └── database.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── storeController.js
│   │   └── ratingController.js
│   ├── middleware/
│   │   ├── auth.js
│   │   └── validation.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── storeRoutes.js
│   │   └── ratingRoutes.js
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── contexts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
└── README.md
```

## Testing the Application

1. **Admin Flow**:
   - Login with admin credentials
   - Create new users and stores
   - View dashboard statistics
   - Manage users and stores

2. **User Flow**:
   - Sign up as a new user
   - Browse stores
   - Submit ratings
   - View and update ratings
   - Update password

3. **Store Owner Flow**:
   - Admin creates a store and assigns owner
   - Owner logs in
   - Views dashboard with ratings
   - Sees users who rated their store

## Notes

- The application automatically creates the database and tables on first run
- A default admin user is created if none exists
- Store owners cannot rate their own stores
- Each user can submit only one rating per store
- Ratings can be updated but not deleted by users

## Security Considerations

- Passwords are hashed using bcrypt
- JWT tokens for authentication
- Input validation on both frontend and backend
- SQL injection prevention through parameterized queries
- CORS configuration for API security
