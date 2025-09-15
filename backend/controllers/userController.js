const bcrypt = require('bcryptjs');
const { pool } = require('../config/database');

// Get all users (admin only)
const getAllUsers = async (req, res) => {
  try {
    const { name, email, address, role, sortBy, sortOrder, page = 1, limit = 10 } = req.query;

    let query = `
      SELECT u.id, u.name, u.email, u.address, u.role, u.created_at,
             COALESCE(AVG(r.rating), 0) as average_rating
      FROM users u
      LEFT JOIN stores s ON u.id = s.owner_id AND u.role = 'store_owner'
      LEFT JOIN ratings r ON s.id = r.store_id
      WHERE 1=1
    `;
    
    const queryParams = [];

    // Apply filters
    if (name) {
      query += ' AND u.name LIKE ?';
      queryParams.push(`%${name}%`);
    }
    if (email) {
      query += ' AND u.email LIKE ?';
      queryParams.push(`%${email}%`);
    }
    if (address) {
      query += ' AND u.address LIKE ?';
      queryParams.push(`%${address}%`);
    }
    if (role && ['admin', 'user', 'store_owner'].includes(role)) {
      query += ' AND u.role = ?';
      queryParams.push(role);
    }

    query += ' GROUP BY u.id';

    // Apply sorting
    const validSortFields = ['name', 'email', 'role', 'created_at'];
    const orderBy = validSortFields.includes(sortBy) ? sortBy : 'created_at';
    const order = sortOrder === 'asc' ? 'ASC' : 'DESC';
    query += ` ORDER BY u.${orderBy} ${order}`;

    // Apply pagination
    const offset = (page - 1) * limit;
    query += ' LIMIT ? OFFSET ?';
    queryParams.push(parseInt(limit), offset);

    // Get total count for pagination
    let countQuery = 'SELECT COUNT(DISTINCT u.id) as total FROM users u WHERE 1=1';
    const countParams = [];
    
    if (name) {
      countQuery += ' AND u.name LIKE ?';
      countParams.push(`%${name}%`);
    }
    if (email) {
      countQuery += ' AND u.email LIKE ?';
      countParams.push(`%${email}%`);
    }
    if (address) {
      countQuery += ' AND u.address LIKE ?';
      countParams.push(`%${address}%`);
    }
    if (role && ['admin', 'user', 'store_owner'].includes(role)) {
      countQuery += ' AND u.role = ?';
      countParams.push(role);
    }

    const [users] = await pool.query(query, queryParams);
    const [countResult] = await pool.query(countQuery, countParams);
    const totalUsers = countResult[0].total;

    res.json({
      success: true,
      data: {
        users,
        pagination: {
          total: totalUsers,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(totalUsers / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching users',
      error: error.message
    });
  }
};

// Get single user (admin only)
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const [users] = await pool.query(
      `SELECT u.id, u.name, u.email, u.address, u.role, u.created_at,
              COALESCE(AVG(r.rating), 0) as average_rating,
              COUNT(DISTINCT r.id) as total_ratings,
              s.id as store_id, s.name as store_name
       FROM users u
       LEFT JOIN stores s ON u.id = s.owner_id AND u.role = 'store_owner'
       LEFT JOIN ratings r ON s.id = r.store_id
       WHERE u.id = ?
       GROUP BY u.id`,
      [id]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const user = users[0];

    // If store owner, get additional store details
    if (user.role === 'store_owner' && user.store_id) {
      const [ratingDetails] = await pool.query(
        `SELECT u.name as user_name, u.email as user_email, r.rating, r.updated_at
         FROM ratings r
         JOIN users u ON r.user_id = u.id
         WHERE r.store_id = ?
         ORDER BY r.updated_at DESC`,
        [user.store_id]
      );
      user.rating_details = ratingDetails;
    }

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Get user by id error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user',
      error: error.message
    });
  }
};

// Create new user (admin only)
const createUser = async (req, res) => {
  try {
    const { name, email, password, address, role } = req.body;

    // Check if user already exists
    const [existingUser] = await pool.query(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );

    if (existingUser.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists'
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const [result] = await pool.query(
      'INSERT INTO users (name, email, password, address, role) VALUES (?, ?, ?, ?, ?)',
      [name, email, hashedPassword, address, role]
    );

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: {
        id: result.insertId,
        name,
        email,
        role
      }
    });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating user',
      error: error.message
    });
  }
};

// Update user (admin only)
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, address, role } = req.body;

    // Check if user exists
    const [existingUser] = await pool.query(
      'SELECT id FROM users WHERE id = ?',
      [id]
    );

    if (existingUser.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Build update query dynamically
    const updates = [];
    const values = [];

    if (name) {
      updates.push('name = ?');
      values.push(name);
    }
    if (email) {
      // Check if email is already taken by another user
      const [emailCheck] = await pool.query(
        'SELECT id FROM users WHERE email = ? AND id != ?',
        [email, id]
      );
      if (emailCheck.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'Email already in use'
        });
      }
      updates.push('email = ?');
      values.push(email);
    }
    if (address !== undefined) {
      updates.push('address = ?');
      values.push(address);
    }
    if (role) {
      updates.push('role = ?');
      values.push(role);
    }

    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No fields to update'
      });
    }

    values.push(id);
    const query = `UPDATE users SET ${updates.join(', ')} WHERE id = ?`;
    
    await pool.query(query, values);

    res.json({
      success: true,
      message: 'User updated successfully'
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating user',
      error: error.message
    });
  }
};

// Delete user (admin only)
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if user exists
    const [existingUser] = await pool.query(
      'SELECT id, role FROM users WHERE id = ?',
      [id]
    );

    if (existingUser.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Prevent deleting the last admin
    if (existingUser[0].role === 'admin') {
      const [adminCount] = await pool.query(
        'SELECT COUNT(*) as count FROM users WHERE role = ?',
        ['admin']
      );
      if (adminCount[0].count <= 1) {
        return res.status(400).json({
          success: false,
          message: 'Cannot delete the last admin user'
        });
      }
    }

    // Delete user (will cascade delete ratings)
    await pool.query('DELETE FROM users WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting user',
      error: error.message
    });
  }
};

// Get dashboard stats (admin only)
const getDashboardStats = async (req, res) => {
  try {
    // Get total users
    const [userCount] = await pool.query(
      'SELECT COUNT(*) as total FROM users'
    );

    // Get users by role
    const [usersByRole] = await pool.query(
      'SELECT role, COUNT(*) as count FROM users GROUP BY role'
    );

    // Get total stores
    const [storeCount] = await pool.query(
      'SELECT COUNT(*) as total FROM stores'
    );

    // Get total ratings
    const [ratingCount] = await pool.query(
      'SELECT COUNT(*) as total FROM ratings'
    );

    // Get average rating across all stores
    const [avgRating] = await pool.query(
      'SELECT AVG(rating) as average FROM ratings'
    );

    // Get recent activities
    const [recentUsers] = await pool.query(
      'SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC LIMIT 5'
    );

    const [recentRatings] = await pool.query(
      `SELECT r.id, r.rating, r.created_at,
              u.name as user_name,
              s.name as store_name
       FROM ratings r
       JOIN users u ON r.user_id = u.id
       JOIN stores s ON r.store_id = s.id
       ORDER BY r.created_at DESC
       LIMIT 5`
    );

    res.json({
      success: true,
      data: {
        stats: {
          totalUsers: userCount[0].total,
          usersByRole: usersByRole.reduce((acc, curr) => {
            acc[curr.role] = curr.count;
            return acc;
          }, {}),
          totalStores: storeCount[0].total,
          totalRatings: ratingCount[0].total,
          averageRating: avgRating[0].average || 0
        },
        recentActivities: {
          users: recentUsers,
          ratings: recentRatings
        }
      }
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard stats',
      error: error.message
    });
  }
};

module.exports = {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  getDashboardStats
};
