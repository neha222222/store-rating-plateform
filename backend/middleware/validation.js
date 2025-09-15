const { body, validationResult } = require('express-validator');

// Validation rules
const validationRules = {
  // User validation rules
  signup: [
    body('name')
      .trim()
      .isLength({ min: 20, max: 60 })
      .withMessage('Name must be between 20 and 60 characters'),
    body('email')
      .trim()
      .isEmail()
      .normalizeEmail()
      .withMessage('Please provide a valid email'),
    body('password')
      .isLength({ min: 8, max: 16 })
      .withMessage('Password must be between 8 and 16 characters')
      .matches(/^(?=.*[A-Z])(?=.*[!@#$%^&*])/)
      .withMessage('Password must contain at least one uppercase letter and one special character'),
    body('address')
      .trim()
      .isLength({ max: 400 })
      .withMessage('Address must not exceed 400 characters')
  ],

  login: [
    body('email')
      .trim()
      .isEmail()
      .normalizeEmail()
      .withMessage('Please provide a valid email'),
    body('password')
      .notEmpty()
      .withMessage('Password is required')
  ],

  createUser: [
    body('name')
      .trim()
      .isLength({ min: 20, max: 60 })
      .withMessage('Name must be between 20 and 60 characters'),
    body('email')
      .trim()
      .isEmail()
      .normalizeEmail()
      .withMessage('Please provide a valid email'),
    body('password')
      .isLength({ min: 8, max: 16 })
      .withMessage('Password must be between 8 and 16 characters')
      .matches(/^(?=.*[A-Z])(?=.*[!@#$%^&*])/)
      .withMessage('Password must contain at least one uppercase letter and one special character'),
    body('address')
      .trim()
      .isLength({ max: 400 })
      .withMessage('Address must not exceed 400 characters'),
    body('role')
      .isIn(['admin', 'user', 'store_owner'])
      .withMessage('Invalid role specified')
  ],

  updatePassword: [
    body('currentPassword')
      .notEmpty()
      .withMessage('Current password is required'),
    body('newPassword')
      .isLength({ min: 8, max: 16 })
      .withMessage('Password must be between 8 and 16 characters')
      .matches(/^(?=.*[A-Z])(?=.*[!@#$%^&*])/)
      .withMessage('Password must contain at least one uppercase letter and one special character')
  ],

  // Store validation rules
  createStore: [
    body('name')
      .trim()
      .isLength({ min: 20, max: 60 })
      .withMessage('Store name must be between 20 and 60 characters'),
    body('email')
      .trim()
      .isEmail()
      .normalizeEmail()
      .withMessage('Please provide a valid email'),
    body('address')
      .trim()
      .isLength({ min: 1, max: 400 })
      .withMessage('Address is required and must not exceed 400 characters'),
    body('owner_id')
      .optional()
      .isInt()
      .withMessage('Owner ID must be a valid integer')
  ],

  updateStore: [
    body('name')
      .optional()
      .trim()
      .isLength({ min: 20, max: 60 })
      .withMessage('Store name must be between 20 and 60 characters'),
    body('email')
      .optional()
      .trim()
      .isEmail()
      .normalizeEmail()
      .withMessage('Please provide a valid email'),
    body('address')
      .optional()
      .trim()
      .isLength({ min: 1, max: 400 })
      .withMessage('Address must not exceed 400 characters')
  ],

  // Rating validation rules
  submitRating: [
    body('rating')
      .isInt({ min: 1, max: 5 })
      .withMessage('Rating must be between 1 and 5')
  ]
};

// Middleware to handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(err => ({
        field: err.param,
        message: err.msg
      }))
    });
  }
  
  next();
};

// Export validation middleware combinations
module.exports = {
  validateSignup: [...validationRules.signup, handleValidationErrors],
  validateLogin: [...validationRules.login, handleValidationErrors],
  validateCreateUser: [...validationRules.createUser, handleValidationErrors],
  validateUpdatePassword: [...validationRules.updatePassword, handleValidationErrors],
  validateCreateStore: [...validationRules.createStore, handleValidationErrors],
  validateUpdateStore: [...validationRules.updateStore, handleValidationErrors],
  validateSubmitRating: [...validationRules.submitRating, handleValidationErrors]
};
