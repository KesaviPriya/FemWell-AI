import { validationResult } from 'express-validator';
import { errorResponse } from '../utils/apiResponse.js';
import { ERROR_CODES } from '../utils/errorCodes.js';

/**
 * Middleware to check request validation results and return formatted errors.
 */
export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json(
      errorResponse(
        'Input validation failed.',
        ERROR_CODES.VALIDATION_ERROR,
        errors.array().map((err) => ({
          field: err.path || err.param,
          message: err.msg
        }))
      )
    );
  }
  next();
};

export default validate;
