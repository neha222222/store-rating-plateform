const express = require('express');
const router = express.Router();
const {
  submitRating,
  getUserRating,
  deleteRating,
  getStoreRatings,
  getUserRatings
} = require('../controllers/ratingController');
const { verifyToken, isNormalUser } = require('../middleware/auth');
const { validateSubmitRating } = require('../middleware/validation');

// All routes require authentication
router.use(verifyToken);

// User rating operations (normal users only)
router.post('/store/:store_id', isNormalUser, validateSubmitRating, submitRating);
router.get('/store/:store_id/user', isNormalUser, getUserRating);
router.delete('/store/:store_id', isNormalUser, deleteRating);

// Get store ratings (admin/owner can access via store routes)
router.get('/store/:store_id', getStoreRatings);

// Get user's all ratings
router.get('/user', getUserRatings);

module.exports = router;
