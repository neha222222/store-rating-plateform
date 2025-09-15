const { pool } = require('../config/database');

// Submit or update rating
const submitRating = async (req, res) => {
  try {
    const { store_id } = req.params;
    const { rating } = req.body;
    const userId = req.user.id;

    // Check if user is trying to rate their own store
    const [storeOwner] = await pool.query(
      'SELECT owner_id FROM stores WHERE id = ?',
      [store_id]
    );

    if (storeOwner.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Store not found'
      });
    }

    if (storeOwner[0].owner_id === userId) {
      return res.status(400).json({
        success: false,
        message: 'You cannot rate your own store'
      });
    }

    // Check if rating already exists
    const [existingRating] = await pool.query(
      'SELECT id FROM ratings WHERE user_id = ? AND store_id = ?',
      [userId, store_id]
    );

    let message;
    if (existingRating.length > 0) {
      // Update existing rating
      await pool.query(
        'UPDATE ratings SET rating = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ? AND store_id = ?',
        [rating, userId, store_id]
      );
      message = 'Rating updated successfully';
    } else {
      // Create new rating
      await pool.query(
        'INSERT INTO ratings (user_id, store_id, rating) VALUES (?, ?, ?)',
        [userId, store_id, rating]
      );
      message = 'Rating submitted successfully';
    }

    // Get updated store rating
    const [storeRating] = await pool.query(
      `SELECT COALESCE(AVG(rating), 0) as average_rating,
              COUNT(*) as total_ratings
       FROM ratings
       WHERE store_id = ?`,
      [store_id]
    );

    res.json({
      success: true,
      message,
      data: {
        user_rating: rating,
        store_average: parseFloat(storeRating[0].average_rating) || 0,
        total_ratings: storeRating[0].total_ratings
      }
    });
  } catch (error) {
    console.error('Submit rating error:', error);
    res.status(500).json({
      success: false,
      message: 'Error submitting rating',
      error: error.message
    });
  }
};

// Get user's rating for a store
const getUserRating = async (req, res) => {
  try {
    const { store_id } = req.params;
    const userId = req.user.id;

    const [rating] = await pool.query(
      'SELECT rating, created_at, updated_at FROM ratings WHERE user_id = ? AND store_id = ?',
      [userId, store_id]
    );

    if (rating.length === 0) {
      return res.json({
        success: true,
        data: {
          rated: false,
          rating: null
        }
      });
    }

    res.json({
      success: true,
      data: {
        rated: true,
        rating: rating[0].rating,
        created_at: rating[0].created_at,
        updated_at: rating[0].updated_at
      }
    });
  } catch (error) {
    console.error('Get user rating error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching rating',
      error: error.message
    });
  }
};

// Delete rating
const deleteRating = async (req, res) => {
  try {
    const { store_id } = req.params;
    const userId = req.user.id;

    const [result] = await pool.query(
      'DELETE FROM ratings WHERE user_id = ? AND store_id = ?',
      [userId, store_id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Rating not found'
      });
    }

    // Get updated store rating
    const [storeRating] = await pool.query(
      `SELECT COALESCE(AVG(rating), 0) as average_rating,
              COUNT(*) as total_ratings
       FROM ratings
       WHERE store_id = ?`,
      [store_id]
    );

    res.json({
      success: true,
      message: 'Rating deleted successfully',
      data: {
        store_average: parseFloat(storeRating[0].average_rating) || 0,
        total_ratings: storeRating[0].total_ratings
      }
    });
  } catch (error) {
    console.error('Delete rating error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting rating',
      error: error.message
    });
  }
};

// Get all ratings for a store (admin/owner only)
const getStoreRatings = async (req, res) => {
  try {
    const { store_id } = req.params;
    const { page = 1, limit = 10 } = req.query;

    // Check if user has permission
    const [store] = await pool.query(
      'SELECT owner_id FROM stores WHERE id = ?',
      [store_id]
    );

    if (store.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Store not found'
      });
    }

    // Only admin or store owner can view all ratings
    if (req.user.role !== 'admin' && 
        !(req.user.role === 'store_owner' && store[0].owner_id === req.user.id)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    const offset = (page - 1) * limit;

    // Get ratings with user details
    const [ratings] = await pool.query(
      `SELECT r.id, r.rating, r.created_at, r.updated_at,
              u.id as user_id, u.name as user_name, u.email as user_email
       FROM ratings r
       JOIN users u ON r.user_id = u.id
       WHERE r.store_id = ?
       ORDER BY r.updated_at DESC
       LIMIT ? OFFSET ?`,
      [store_id, parseInt(limit), offset]
    );

    // Get total count
    const [countResult] = await pool.query(
      'SELECT COUNT(*) as total FROM ratings WHERE store_id = ?',
      [store_id]
    );

    // Get rating statistics
    const [stats] = await pool.query(
      `SELECT 
        AVG(rating) as average,
        COUNT(*) as total,
        SUM(CASE WHEN rating = 5 THEN 1 ELSE 0 END) as five_star,
        SUM(CASE WHEN rating = 4 THEN 1 ELSE 0 END) as four_star,
        SUM(CASE WHEN rating = 3 THEN 1 ELSE 0 END) as three_star,
        SUM(CASE WHEN rating = 2 THEN 1 ELSE 0 END) as two_star,
        SUM(CASE WHEN rating = 1 THEN 1 ELSE 0 END) as one_star
       FROM ratings
       WHERE store_id = ?`,
      [store_id]
    );

    res.json({
      success: true,
      data: {
        ratings,
        statistics: {
          average: parseFloat(stats[0].average) || 0,
          total: stats[0].total,
          distribution: {
            5: stats[0].five_star,
            4: stats[0].four_star,
            3: stats[0].three_star,
            2: stats[0].two_star,
            1: stats[0].one_star
          }
        },
        pagination: {
          total: countResult[0].total,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(countResult[0].total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get store ratings error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching store ratings',
      error: error.message
    });
  }
};

// Get user's all ratings
const getUserRatings = async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 10 } = req.query;

    const offset = (page - 1) * limit;

    // Get user's ratings with store details
    const [ratings] = await pool.query(
      `SELECT r.id, r.rating, r.created_at, r.updated_at,
              s.id as store_id, s.name as store_name, s.address as store_address,
              (SELECT AVG(rating) FROM ratings WHERE store_id = s.id) as store_average
       FROM ratings r
       JOIN stores s ON r.store_id = s.id
       WHERE r.user_id = ?
       ORDER BY r.updated_at DESC
       LIMIT ? OFFSET ?`,
      [userId, parseInt(limit), offset]
    );

    // Get total count
    const [countResult] = await pool.query(
      'SELECT COUNT(*) as total FROM ratings WHERE user_id = ?',
      [userId]
    );

    res.json({
      success: true,
      data: {
        ratings: ratings.map(r => ({
          ...r,
          store_average: parseFloat(r.store_average) || 0
        })),
        pagination: {
          total: countResult[0].total,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(countResult[0].total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get user ratings error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user ratings',
      error: error.message
    });
  }
};

module.exports = {
  submitRating,
  getUserRating,
  deleteRating,
  getStoreRatings,
  getUserRatings
};
