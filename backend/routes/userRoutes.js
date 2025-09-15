const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  getDashboardStats
} = require('../controllers/userController');
const { verifyToken, isAdmin } = require('../middleware/auth');
const { validateCreateUser } = require('../middleware/validation');

// All routes require authentication and admin privileges
router.use(verifyToken);

// Admin dashboard stats
router.get('/dashboard', isAdmin, getDashboardStats);

// User CRUD operations (admin only)
router.get('/', isAdmin, getAllUsers);
router.get('/:id', isAdmin, getUserById);
router.post('/', isAdmin, validateCreateUser, createUser);
router.put('/:id', isAdmin, updateUser);
router.delete('/:id', isAdmin, deleteUser);

module.exports = router;
