import { body, param, query, validationResult } from 'express-validator';

// Validation middleware factory
const handleValidationErrors = (req: any, res: any, next: any) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: errors.array().map(err => ({
        field: err.type === 'field' ? err.path : 'unknown',
        message: err.msg,
        value: err.type === 'field' ? err.value : undefined
      }))
    });
  }
  next();
};

// Book validation rules
export const validateBook = [
  body('serialNumber')
    .notEmpty()
    .withMessage('Serial number is required')
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Serial number must be between 1 and 50 characters'),
  
  body('title')
    .notEmpty()
    .withMessage('Title is required')
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Title must be between 1 and 200 characters'),
  
  body('author')
    .notEmpty()
    .withMessage('Author is required')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Author must be between 1 and 100 characters'),
  
  body('category')
    .isIn(['Fiction', 'Science Fiction', 'Fantasy', 'Mystery', 'Non-Fiction', 'History', 'Biography'])
    .withMessage('Invalid category'),
  
  body('shelfLocation')
    .notEmpty()
    .withMessage('Shelf location is required')
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Shelf location must be between 1 and 50 characters'),
  
  body('publicationYear')
    .isInt({ min: 1000, max: new Date().getFullYear() })
    .withMessage(`Publication year must be between 1000 and ${new Date().getFullYear()}`),
  
  body('description')
    .notEmpty()
    .withMessage('Description is required')
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage('Description must be between 10 and 1000 characters'),
  
  body('imageUrl')
    .isURL()
    .withMessage('Invalid image URL'),
  
  body('available')
    .isBoolean()
    .withMessage('Available must be a boolean value'),
  
  handleValidationErrors
];

// User registration validation
export const validateUserRegistration = [
  body('credentials.user')
    .notEmpty()
    .withMessage('Username is required')
    .trim()
    .isLength({ min: 3, max: 30 })
    .withMessage('Username must be between 3 and 30 characters')
    .matches(/^[a-zA-Z0-9_-]+$/)
    .withMessage('Username can only contain letters, numbers, underscores, and hyphens'),
  
  body('credentials.email')
    .isEmail()
    .withMessage('Invalid email format')
    .normalizeEmail(),
  
  body('credentials.pass')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
    .matches(/^(?=.*[a-zA-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one letter and one number'),
  
  handleValidationErrors
];

// Login validation
export const validateLogin = [
  body('credentials.user')
    .notEmpty()
    .withMessage('Username or email is required')
    .trim(),
  
  body('credentials.pass')
    .notEmpty()
    .withMessage('Password is required'),
  
  handleValidationErrors
];

// Checkout validation
export const validateCheckout = [
  body('bookSerialNumber')
    .notEmpty()
    .withMessage('Book serial number is required')
    .trim(),
  
  body('readerId')
    .isMongoId()
    .withMessage('Invalid reader ID format'),
  
  handleValidationErrors
];

// Return validation
export const validateReturn = [
  body('bookSerialNumber')
    .notEmpty()
    .withMessage('Book serial number is required')
    .trim(),
  
  body('readerId')
    .isMongoId()
    .withMessage('Invalid reader ID format'),
  
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  
  handleValidationErrors
];

// Pagination validation
export const validatePagination = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  
  query('sortBy')
    .optional()
    .isIn(['title', 'author', 'publicationYear', 'category', 'checkoutDate', 'username', 'email'])
    .withMessage('Invalid sort field'),
  
  query('sortOrder')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('Sort order must be either asc or desc'),
  
  handleValidationErrors
];

// MongoDB ObjectId validation
export const validateObjectId = (paramName: string = 'id') => [
  param(paramName)
    .isMongoId()
    .withMessage(`Invalid ${paramName} format`),
  
  handleValidationErrors
];

// Search validation
export const validateSearch = [
  query('search')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Search term must be between 1 and 100 characters'),
  
  query('category')
    .optional()
    .isIn(['Fiction', 'Science Fiction', 'Fantasy', 'Mystery', 'Non-Fiction', 'History', 'Biography'])
    .withMessage('Invalid category'),
  
  query('available')
    .optional()
    .isBoolean()
    .withMessage('Available must be a boolean value'),
  
  handleValidationErrors
];

// Password reset validation
export const validatePasswordReset = [
  body('token')
    .notEmpty()
    .withMessage('Reset token is required'),
  
  body('newPass')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
    .matches(/^(?=.*[a-zA-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one letter and one number'),
  
  handleValidationErrors
];

// Email validation for password recovery
export const validateEmail = [
  body('email')
    .isEmail()
    .withMessage('Invalid email format')
    .normalizeEmail(),
  
  handleValidationErrors
];

export default {
  validateBook,
  validateUserRegistration,
  validateLogin,
  validateCheckout,
  validateReturn,
  validatePagination,
  validateObjectId,
  validateSearch,
  validatePasswordReset,
  validateEmail,
  handleValidationErrors
};