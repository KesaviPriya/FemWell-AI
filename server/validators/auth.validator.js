import { body } from 'express-validator';

export const registerValidator = [
  body('name')
    .notEmpty()
    .withMessage('Name is required.')
    .trim(),
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email address.')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long.')
    .matches(/^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9])/)
    .withMessage('Password must contain at least one uppercase letter, one digit, and one special character.'),
  body('role')
    .optional()
    .isIn(['user', 'doctor'])
    .withMessage('Invalid registration role specified.')
];

export const loginValidator = [
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email address.')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password is required.')
];

export const resetPasswordValidator = [
  body('password')
    .isLength({ min: 6 })
    .withMessage('New password must be at least 6 characters long.')
    .matches(/^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9])/)
    .withMessage('Password must contain at least one uppercase letter, one digit, and one special character.')
];

