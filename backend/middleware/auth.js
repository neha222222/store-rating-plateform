const jwt = require('jsonwebtoken');
const config = require('../config/config');
const { pool } = require('../config/database');

// Generate JWT Token
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, config.jwt.secret, {
    expiresIn: config.jwt.expire
  });
};

// Verify JWT Token
const verifyToken = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'No token, authorization denied'
      });
    }

    const decoded = jwt.verify(token, config.jwt.secret);
    
    // Get user from database
    const [users] = await pool.query(
      'SELECT id, name, email, role, address FROM users WHERE id = ?',
      [decoded.id]
    );

    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Token is not valid'
      });
    }

    req.user = users[0];
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    return res.status(401).json({
      success: false,
      message: 'Token is not valid'
    });
  }
};

// Check if user is admin
const isAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Admin privileges required.'
    });
  }
  next();
};

// Check if user is store owner
const isStoreOwner = (req, res, next) => {
  if (req.user.role !== 'store_owner') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Store owner privileges required.'
    });
  }
  next();
};

// Check if user is normal user
const isNormalUser = (req, res, next) => {
  if (req.user.role !== 'user') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. User privileges required.'
    });
  }
  next();
};

// Check if user can access (admin or the user themselves)
const canAccess = (req, res, next) => {
  const requestedUserId = parseInt(req.params.id);
  
  if (req.user.role === 'admin' || req.user.id === requestedUserId) {
    next();
  } else {
    return res.status(403).json({
      success: false,
      message: 'Access denied. You can only access your own data.'
    });
  }
};

module.exports = {
  generateToken,
  verifyToken,
  isAdmin,
  isStoreOwner,
  isNormalUser,
  canAccess
};
