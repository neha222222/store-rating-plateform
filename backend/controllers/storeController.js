const { pool } = require('../config/database');

// Get all stores
const getAllStores = async (req, res) => {
  try {
    const { name, address, sortBy, sortOrder, page = 1, limit = 10 } = req.query;
    const userId = req.user?.id;

    let query = `
      SELECT s.id, s.name, s.email, s.address, s.created_at,
             COALESCE(AVG(r.rating), 0) as average_rating,
             COUNT(DISTINCT r.id) as total_ratings,
             u.name as owner_name, u.id as owner_id
    `;

    // Add user's own rating if logged in
    if (userId) {
      query += `, ur.rating as user_rating`;
    }

    query += `
      FROM stores s
      LEFT JOIN users u ON s.owner_id = u.id
      LEFT JOIN ratings r ON s.id = r.store_id
    `;

    if (userId) {
      query += ` LEFT JOIN ratings ur ON s.id = ur.store_id AND ur.user_id = ?`;
    }

    query += ` WHERE 1=1`;

    const queryParams = [];
    if (userId) {
      queryParams.push(userId);
    }

    // Apply filters
    if (name) {
      query += ' AND s.name LIKE ?';
      queryParams.push(`%${name}%`);
    }
    if (address) {
      query += ' AND s.address LIKE ?';
      queryParams.push(`%${address}%`);
    }

    query += ' GROUP BY s.id';

    // Apply sorting
    const validSortFields = ['name', 'average_rating', 'created_at'];
    let orderBy = validSortFields.includes(sortBy) ? sortBy : 'created_at';
    
    if (orderBy === 'average_rating') {
      orderBy = 'COALESCE(AVG(r.rating), 0)';
      query = query.replace('GROUP BY s.id', `GROUP BY s.id, ur.rating`);
    }
    
    const order = sortOrder === 'asc' ? 'ASC' : 'DESC';
    query += ` ORDER BY ${orderBy} ${order}`;

    // Apply pagination
    const offset = (page - 1) * limit;
    query += ' LIMIT ? OFFSET ?';
    queryParams.push(parseInt(limit), offset);

    // Get total count for pagination
    let countQuery = 'SELECT COUNT(*) as total FROM stores s WHERE 1=1';
    const countParams = [];
    
    if (name) {
      countQuery += ' AND s.name LIKE ?';
      countParams.push(`%${name}%`);
    }
    if (address) {
      countQuery += ' AND s.address LIKE ?';
      countParams.push(`%${address}%`);
    }

    const [stores] = await pool.query(query, queryParams);
    const [countResult] = await pool.query(countQuery, countParams);
    const totalStores = countResult[0].total;

    res.json({
      success: true,
      data: {
        stores: stores.map(store => ({
          ...store,
          average_rating: parseFloat(store.average_rating) || 0,
          user_rating: store.user_rating || null
        })),
        pagination: {
          total: totalStores,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(totalStores / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get all stores error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching stores',
      error: error.message
    });
  }
};

// Get single store
const getStoreById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    let query = `
      SELECT s.*, 
             COALESCE(AVG(r.rating), 0) as average_rating,
             COUNT(DISTINCT r.id) as total_ratings,
             u.name as owner_name, u.email as owner_email
    `;

    if (userId) {
      query += `, ur.rating as user_rating`;
    }

    query += `
      FROM stores s
      LEFT JOIN users u ON s.owner_id = u.id
      LEFT JOIN ratings r ON s.id = r.store_id
    `;

    if (userId) {
      query += ` LEFT JOIN ratings ur ON s.id = ur.store_id AND ur.user_id = ?`;
    }

    query += ` WHERE s.id = ? GROUP BY s.id`;

    const queryParams = userId ? [userId, id] : [id];
    const [stores] = await pool.query(query, queryParams);

    if (stores.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Store not found'
      });
    }

    const store = stores[0];

    // Get rating breakdown
    const [ratingBreakdown] = await pool.query(
      `SELECT rating, COUNT(*) as count
       FROM ratings
       WHERE store_id = ?
       GROUP BY rating
       ORDER BY rating DESC`,
      [id]
    );

    // Get recent ratings (for store owner or admin)
    let recentRatings = [];
    if (req.user && (req.user.role === 'admin' || 
        (req.user.role === 'store_owner' && store.owner_id === req.user.id))) {
      const [ratings] = await pool.query(
        `SELECT r.rating, r.created_at, r.updated_at,
                u.id as user_id, u.name as user_name, u.email as user_email
         FROM ratings r
         JOIN users u ON r.user_id = u.id
         WHERE r.store_id = ?
         ORDER BY r.updated_at DESC
         LIMIT 10`,
        [id]
      );
      recentRatings = ratings;
    }

    res.json({
      success: true,
      data: {
        ...store,
        average_rating: parseFloat(store.average_rating) || 0,
        user_rating: store.user_rating || null,
        rating_breakdown: ratingBreakdown,
        recent_ratings: recentRatings
      }
    });
  } catch (error) {
    console.error('Get store by id error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching store',
      error: error.message
    });
  }
};

// Create new store (admin only)
const createStore = async (req, res) => {
  try {
    const { name, email, address, owner_id } = req.body;

    // Check if store with email already exists
    const [existingStore] = await pool.query(
      'SELECT id FROM stores WHERE email = ?',
      [email]
    );

    if (existingStore.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Store with this email already exists'
      });
    }

    // If owner_id is provided, verify the user exists and update their role
    if (owner_id) {
      const [owner] = await pool.query(
        'SELECT id, role FROM users WHERE id = ?',
        [owner_id]
      );

      if (owner.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Owner user not found'
        });
      }

      // Check if user already owns a store
      const [existingOwnership] = await pool.query(
        'SELECT id FROM stores WHERE owner_id = ?',
        [owner_id]
      );

      if (existingOwnership.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'This user already owns a store'
        });
      }

      // Update user role to store_owner if not already
      if (owner[0].role !== 'store_owner') {
        await pool.query(
          'UPDATE users SET role = ? WHERE id = ?',
          ['store_owner', owner_id]
        );
      }
    }

    // Create store
    const [result] = await pool.query(
      'INSERT INTO stores (name, email, address, owner_id) VALUES (?, ?, ?, ?)',
      [name, email, address, owner_id || null]
    );

    res.status(201).json({
      success: true,
      message: 'Store created successfully',
      data: {
        id: result.insertId,
        name,
        email,
        address,
        owner_id
      }
    });
  } catch (error) {
    console.error('Create store error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating store',
      error: error.message
    });
  }
};

// Update store (admin only)
const updateStore = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, address, owner_id } = req.body;

    // Check if store exists
    const [existingStore] = await pool.query(
      'SELECT id, owner_id FROM stores WHERE id = ?',
      [id]
    );

    if (existingStore.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Store not found'
      });
    }

    const currentOwnerId = existingStore[0].owner_id;

    // Build update query dynamically
    const updates = [];
    const values = [];

    if (name) {
      updates.push('name = ?');
      values.push(name);
    }
    if (email) {
      // Check if email is already taken by another store
      const [emailCheck] = await pool.query(
        'SELECT id FROM stores WHERE email = ? AND id != ?',
        [email, id]
      );
      if (emailCheck.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'Email already in use by another store'
        });
      }
      updates.push('email = ?');
      values.push(email);
    }
    if (address) {
      updates.push('address = ?');
      values.push(address);
    }
    if (owner_id !== undefined) {
      // If changing owner
      if (owner_id !== currentOwnerId) {
        // Verify new owner exists
        if (owner_id) {
          const [newOwner] = await pool.query(
            'SELECT id FROM users WHERE id = ?',
            [owner_id]
          );
          if (newOwner.length === 0) {
            return res.status(400).json({
              success: false,
              message: 'New owner user not found'
            });
          }

          // Check if new owner already has a store
          const [ownerStores] = await pool.query(
            'SELECT id FROM stores WHERE owner_id = ? AND id != ?',
            [owner_id, id]
          );
          if (ownerStores.length > 0) {
            return res.status(400).json({
              success: false,
              message: 'This user already owns another store'
            });
          }

          // Update new owner's role
          await pool.query(
            'UPDATE users SET role = ? WHERE id = ?',
            ['store_owner', owner_id]
          );
        }

        // Update old owner's role back to user if they don't own other stores
        if (currentOwnerId) {
          const [otherStores] = await pool.query(
            'SELECT id FROM stores WHERE owner_id = ? AND id != ?',
            [currentOwnerId, id]
          );
          if (otherStores.length === 0) {
            await pool.query(
              'UPDATE users SET role = ? WHERE id = ? AND role = ?',
              ['user', currentOwnerId, 'store_owner']
            );
          }
        }

        updates.push('owner_id = ?');
        values.push(owner_id || null);
      }
    }

    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No fields to update'
      });
    }

    values.push(id);
    const query = `UPDATE stores SET ${updates.join(', ')} WHERE id = ?`;
    
    await pool.query(query, values);

    res.json({
      success: true,
      message: 'Store updated successfully'
    });
  } catch (error) {
    console.error('Update store error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating store',
      error: error.message
    });
  }
};

// Delete store (admin only)
const deleteStore = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if store exists
    const [existingStore] = await pool.query(
      'SELECT id, owner_id FROM stores WHERE id = ?',
      [id]
    );

    if (existingStore.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Store not found'
      });
    }

    const ownerId = existingStore[0].owner_id;

    // Delete store (will cascade delete ratings)
    await pool.query('DELETE FROM stores WHERE id = ?', [id]);

    // Update owner's role back to user if they don't own other stores
    if (ownerId) {
      const [otherStores] = await pool.query(
        'SELECT id FROM stores WHERE owner_id = ?',
        [ownerId]
      );
      if (otherStores.length === 0) {
        await pool.query(
          'UPDATE users SET role = ? WHERE id = ? AND role = ?',
          ['user', ownerId, 'store_owner']
        );
      }
    }

    res.json({
      success: true,
      message: 'Store deleted successfully'
    });
  } catch (error) {
    console.error('Delete store error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting store',
      error: error.message
    });
  }
};

// Get store dashboard (for store owners)
const getStoreDashboard = async (req, res) => {
  try {
    const ownerId = req.user.id;

    // Get store details
    const [stores] = await pool.query(
      `SELECT s.*, 
              COALESCE(AVG(r.rating), 0) as average_rating,
              COUNT(DISTINCT r.id) as total_ratings
       FROM stores s
       LEFT JOIN ratings r ON s.id = r.store_id
       WHERE s.owner_id = ?
       GROUP BY s.id`,
      [ownerId]
    );

    if (stores.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'You do not own any store'
      });
    }

    const store = stores[0];

    // Get rating breakdown
    const [ratingBreakdown] = await pool.query(
      `SELECT rating, COUNT(*) as count
       FROM ratings
       WHERE store_id = ?
       GROUP BY rating
       ORDER BY rating DESC`,
      [store.id]
    );

    // Get users who rated the store
    const [raters] = await pool.query(
      `SELECT u.id, u.name, u.email, r.rating, r.created_at, r.updated_at
       FROM ratings r
       JOIN users u ON r.user_id = u.id
       WHERE r.store_id = ?
       ORDER BY r.updated_at DESC`,
      [store.id]
    );

    // Get rating trends (last 30 days)
    const [trends] = await pool.query(
      `SELECT DATE(created_at) as date, 
              COUNT(*) as count,
              AVG(rating) as avg_rating
       FROM ratings
       WHERE store_id = ? AND created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
       GROUP BY DATE(created_at)
       ORDER BY date DESC`,
      [store.id]
    );

    res.json({
      success: true,
      data: {
        store: {
          ...store,
          average_rating: parseFloat(store.average_rating) || 0
        },
        rating_breakdown: ratingBreakdown,
        users_who_rated: raters,
        rating_trends: trends
      }
    });
  } catch (error) {
    console.error('Get store dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching store dashboard',
      error: error.message
    });
  }
};

module.exports = {
  getAllStores,
  getStoreById,
  createStore,
  updateStore,
  deleteStore,
  getStoreDashboard
};
