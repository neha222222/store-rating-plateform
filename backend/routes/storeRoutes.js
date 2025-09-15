const express = require('express');
const router = express.Router();
const {
  getAllStores,
  getStoreById,
  createStore,
  updateStore,
  deleteStore,
  getStoreDashboard
} = require('../controllers/storeController');
const { verifyToken, isAdmin, isStoreOwner } = require('../middleware/auth');
const { validateCreateStore, validateUpdateStore } = require('../middleware/validation');

// Public route (but better with authentication for user ratings)
router.get('/', getAllStores);
router.get('/dashboard', verifyToken, isStoreOwner, getStoreDashboard);
router.get('/:id', getStoreById);

// Admin only routes
router.post('/', verifyToken, isAdmin, validateCreateStore, createStore);
router.put('/:id', verifyToken, isAdmin, validateUpdateStore, updateStore);
router.delete('/:id', verifyToken, isAdmin, deleteStore);

module.exports = router;
