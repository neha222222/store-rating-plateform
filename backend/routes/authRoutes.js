const express = require('express');
const router = express.Router();
const {
  signup,
  login,
  getMe,
  updatePassword
} = require('../controllers/authController');
const { verifyToken } = require('../middleware/auth');
const {
  validateSignup,
  validateLogin,
  validateUpdatePassword
} = require('../middleware/validation');

// Public routes
router.post('/signup', validateSignup, signup);
router.post('/login', validateLogin, login);

// Protected routes
router.get('/me', verifyToken, getMe);
router.put('/update-password', verifyToken, validateUpdatePassword, updatePassword);

module.exports = router;
