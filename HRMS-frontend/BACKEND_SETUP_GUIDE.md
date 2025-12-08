# Backend Setup Guide - Government HRMS

## Prerequisites

Before starting, ensure you have:
- Node.js (v18 or higher)
- MongoDB (local installation or MongoDB Atlas account)
- npm or yarn package manager
- Git (for version control)

---

## Step 1: Project Initialization

### 1.1 Create Backend Directory

```bash
cd /workspace
mkdir hrms-backend
cd hrms-backend
```

### 1.2 Initialize Node.js Project

```bash
npm init -y
```

### 1.3 Install Dependencies

```bash
# Core dependencies
npm install express mongoose dotenv cors helmet morgan

# Authentication
npm install jsonwebtoken bcrypt

# Validation
npm install express-validator

# File upload
npm install multer

# Date handling
npm install moment

# Development dependencies
npm install --save-dev nodemon
```

---

## Step 2: Project Structure

Create the following directory structure:

```
hrms-backend/
├── src/
│   ├── config/
│   │   ├── database.js
│   │   └── jwt.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Employee.js
│   │   ├── Attendance.js
│   │   ├── Leave.js
│   │   ├── LeaveBalance.js
│   │   ├── Payroll.js
│   │   ├── PerformanceReview.js
│   │   ├── Document.js
│   │   ├── Grievance.js
│   │   ├── Department.js
│   │   ├── Designation.js
│   │   ├── Grade.js
│   │   └── AuditLog.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── employee.routes.js
│   │   ├── attendance.routes.js
│   │   ├── leave.routes.js
│   │   ├── payroll.routes.js
│   │   ├── performance.routes.js
│   │   ├── document.routes.js
│   │   ├── grievance.routes.js
│   │   ├── organization.routes.js
│   │   ├── report.routes.js
│   │   └── user.routes.js
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── employee.controller.js
│   │   ├── attendance.controller.js
│   │   ├── leave.controller.js
│   │   ├── payroll.controller.js
│   │   ├── performance.controller.js
│   │   ├── document.controller.js
│   │   ├── grievance.controller.js
│   │   ├── organization.controller.js
│   │   ├── report.controller.js
│   │   └── user.controller.js
│   ├── middleware/
│   │   ├── auth.middleware.js
│   │   ├── role.middleware.js
│   │   ├── validation.middleware.js
│   │   ├── error.middleware.js
│   │   └── upload.middleware.js
│   ├── utils/
│   │   ├── logger.js
│   │   ├── helpers.js
│   │   └── constants.js
│   └── app.js
├── uploads/
├── .env
├── .env.example
├── .gitignore
├── package.json
└── server.js
```

---

## Step 3: Configuration Files

### 3.1 Environment Variables (.env)

Create `.env` file:

```env
# Server Configuration
NODE_ENV=development
PORT=5000

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/hrms
# For MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/hrms?retryWrites=true&w=majority

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=1h
JWT_REFRESH_SECRET=your_refresh_token_secret
JWT_REFRESH_EXPIRE=7d

# CORS Configuration
FRONTEND_URL=http://localhost:5173

# File Upload Configuration
MAX_FILE_SIZE=5242880
UPLOAD_PATH=./uploads

# Email Configuration (optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

### 3.2 Database Configuration (src/config/database.js)

```javascript
const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
```

### 3.3 JWT Configuration (src/config/jwt.js)

```javascript
const jwt = require('jsonwebtoken');

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE,
  });
};

const generateRefreshToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRE,
  });
};

const verifyToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET);
};

const verifyRefreshToken = (token) => {
  return jwt.verify(token, process.env.JWT_REFRESH_SECRET);
};

module.exports = {
  generateToken,
  generateRefreshToken,
  verifyToken,
  verifyRefreshToken,
};
```

---

## Step 4: Core Application Setup

### 4.1 Main Application File (src/app.js)

```javascript
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');

// Import routes
const authRoutes = require('./routes/auth.routes');
const employeeRoutes = require('./routes/employee.routes');
const attendanceRoutes = require('./routes/attendance.routes');
const leaveRoutes = require('./routes/leave.routes');
const payrollRoutes = require('./routes/payroll.routes');
const performanceRoutes = require('./routes/performance.routes');
const documentRoutes = require('./routes/document.routes');
const grievanceRoutes = require('./routes/grievance.routes');
const organizationRoutes = require('./routes/organization.routes');
const reportRoutes = require('./routes/report.routes');
const userRoutes = require('./routes/user.routes');

// Import middleware
const errorMiddleware = require('./middleware/error.middleware');

const app = express();

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL,
  credentials: true,
}));
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'Server is running' });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/leaves', leaveRoutes);
app.use('/api/payroll', payrollRoutes);
app.use('/api/performance', performanceRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/grievances', grievanceRoutes);
app.use('/api/organization', organizationRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/users', userRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ 
    success: false, 
    error: 'Route not found' 
  });
});

// Error handling middleware
app.use(errorMiddleware);

module.exports = app;
```

### 4.2 Server Entry Point (server.js)

```javascript
require('dotenv').config();
const app = require('./src/app');
const connectDB = require('./src/config/database');

const PORT = process.env.PORT || 5000;

// Connect to database
connectDB();

// Start server
app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});
```

---

## Step 5: Middleware Implementation

### 5.1 Authentication Middleware (src/middleware/auth.middleware.js)

```javascript
const { verifyToken } = require('../config/jwt');
const User = require('../models/User');

const authenticate = async (req, res, next) => {
  try {
    // Get token from header
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ 
        success: false, 
        error: 'No token provided' 
      });
    }

    // Verify token
    const decoded = verifyToken(token);

    // Find user
    const user = await User.findById(decoded.id).select('-password');

    if (!user || !user.isActive) {
      return res.status(401).json({ 
        success: false, 
        error: 'Invalid token' 
      });
    }

    // Attach user to request
    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ 
      success: false, 
      error: 'Token verification failed' 
    });
  }
};

module.exports = authenticate;
```

### 5.2 Role-Based Access Control (src/middleware/role.middleware.js)

```javascript
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ 
        success: false, 
        error: 'Not authenticated' 
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        success: false, 
        error: 'Not authorized to access this resource' 
      });
    }

    next();
  };
};

module.exports = authorize;
```

### 5.3 Error Handling Middleware (src/middleware/error.middleware.js)

```javascript
const errorMiddleware = (err, req, res, next) => {
  console.error(err.stack);

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map(e => e.message);
    return res.status(400).json({ 
      success: false, 
      error: 'Validation Error', 
      details: errors 
    });
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern)[0];
    return res.status(400).json({ 
      success: false, 
      error: `${field} already exists` 
    });
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ 
      success: false, 
      error: 'Invalid token' 
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({ 
      success: false, 
      error: 'Token expired' 
    });
  }

  // Default error
  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Internal Server Error',
    details: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
};

module.exports = errorMiddleware;
```

---

## Step 6: Sample Controller Implementation

### 6.1 Authentication Controller (src/controllers/auth.controller.js)

```javascript
const User = require('../models/User');
const { generateToken, generateRefreshToken } = require('../config/jwt');

// Login
exports.login = async (req, res, next) => {
  try {
    const { username, password } = req.body;

    // Validate input
    if (!username || !password) {
      return res.status(400).json({ 
        success: false, 
        error: 'Please provide username and password' 
      });
    }

    // Find user
    const user = await User.findOne({ username }).populate('employeeId');

    if (!user || !user.isActive) {
      return res.status(401).json({ 
        success: false, 
        error: 'Invalid credentials' 
      });
    }

    // Check password
    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({ 
        success: false, 
        error: 'Invalid credentials' 
      });
    }

    // Generate tokens
    const token = generateToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    // Update refresh token and last login
    user.refreshToken = refreshToken;
    user.lastLogin = new Date();
    await user.save();

    // Send response
    res.status(200).json({
      success: true,
      data: {
        token,
        refreshToken,
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          role: user.role,
          employeeId: user.employeeId
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// Logout
exports.logout = async (req, res, next) => {
  try {
    // Clear refresh token
    req.user.refreshToken = null;
    await req.user.save();

    res.status(200).json({
      success: true,
      message: 'Logged out successfully'
    });
  } catch (error) {
    next(error);
  }
};

// Change password
exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    // Validate input
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ 
        success: false, 
        error: 'Please provide current and new password' 
      });
    }

    // Get user with password
    const user = await User.findById(req.user._id);

    // Check current password
    const isMatch = await user.comparePassword(currentPassword);

    if (!isMatch) {
      return res.status(401).json({ 
        success: false, 
        error: 'Current password is incorrect' 
      });
    }

    // Update password
    user.password = newPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    next(error);
  }
};
```

### 6.2 Sample Route File (src/routes/auth.routes.js)

```javascript
const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const authenticate = require('../middleware/auth.middleware');

router.post('/login', authController.login);
router.post('/logout', authenticate, authController.logout);
router.post('/change-password', authenticate, authController.changePassword);

module.exports = router;
```

---

## Step 7: Package.json Scripts

Update your `package.json`:

```json
{
  "name": "hrms-backend",
  "version": "1.0.0",
  "description": "Government HRMS Backend API",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js",
    "seed": "node src/utils/seed.js"
  },
  "keywords": ["hrms", "api", "express", "mongodb"],
  "author": "Your Name",
  "license": "MIT"
}
```

---

## Step 8: Running the Backend

### 8.1 Start MongoDB

**Local MongoDB:**
```bash
mongod
```

**MongoDB Atlas:**
- Use the connection string in your `.env` file

### 8.2 Start the Server

**Development mode:**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

### 8.3 Test the API

```bash
# Health check
curl http://localhost:5000/health

# Login (after seeding data)
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

---

## Step 9: Connecting Frontend to Backend

### 9.1 Update Frontend API Base URL

In your frontend project (`/workspace/shadcn-ui`), create or update the API configuration:

```typescript
// src/lib/api.ts
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const api = {
  baseURL: API_BASE_URL,
  
  // Helper method for API calls
  async request(endpoint: string, options: RequestInit = {}) {
    const token = localStorage.getItem('token');
    
    const config: RequestInit = {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
    };

    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'API request failed');
    }

    return data;
  },

  // Auth endpoints
  auth: {
    login: (credentials: { username: string; password: string }) =>
      api.request('/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials),
      }),
    
    logout: () =>
      api.request('/auth/logout', { method: 'POST' }),
  },

  // Employee endpoints
  employees: {
    getAll: (params?: URLSearchParams) =>
      api.request(`/employees?${params || ''}`),
    
    getById: (id: string) =>
      api.request(`/employees/${id}`),
    
    create: (data: any) =>
      api.request('/employees', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    
    update: (id: string, data: any) =>
      api.request(`/employees/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
  },

  // Add more endpoint groups as needed
};
```

### 9.2 Update Frontend Environment Variables

Create `.env` file in frontend:

```env
VITE_API_URL=http://localhost:5000/api
```

---

## Step 10: Testing & Deployment

### 10.1 Testing Tools

- **Postman:** Import API collection for testing
- **Thunder Client:** VS Code extension for API testing
- **Jest:** For unit testing (optional)

### 10.2 Deployment Options

**Option 1: Heroku**
```bash
heroku create hrms-backend
git push heroku main
```

**Option 2: DigitalOcean/AWS**
- Set up a VPS
- Install Node.js and MongoDB
- Use PM2 for process management

**Option 3: Render/Railway**
- Connect GitHub repository
- Configure environment variables
- Deploy automatically

---

## Troubleshooting

### Common Issues:

1. **MongoDB Connection Error:**
   - Check if MongoDB is running
   - Verify connection string in `.env`
   - Check network access in MongoDB Atlas

2. **CORS Error:**
   - Verify `FRONTEND_URL` in `.env`
   - Check CORS configuration in `app.js`

3. **Port Already in Use:**
   - Change PORT in `.env`
   - Kill process using the port: `lsof -ti:5000 | xargs kill`

4. **JWT Token Error:**
   - Verify JWT_SECRET is set
   - Check token expiry settings

---

## Next Steps

1. Implement all controllers based on API documentation
2. Add input validation using express-validator
3. Implement file upload functionality
4. Add unit and integration tests
5. Set up logging with Winston
6. Implement rate limiting
7. Add API documentation with Swagger
8. Set up CI/CD pipeline

---

## Additional Resources

- [Express.js Documentation](https://expressjs.com/)
- [Mongoose Documentation](https://mongoosejs.com/)
- [JWT Best Practices](https://jwt.io/introduction)
- [MongoDB Best Practices](https://docs.mongodb.com/manual/administration/production-notes/)