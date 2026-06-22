import { errorResponse } from '../utils/apiResponse.js';
import { ERROR_CODES } from '../utils/errorCodes.js';
import logger from '../utils/logger.js';

/**
 * Express Global Error Handler.
 */
export const errorHandler = (err, req, res, next) => {
  logger.error('Unhandled Error:', err.message, err.stack);

  // JWT Errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json(
      errorResponse('Invalid authentication token.', ERROR_CODES.AUTH_INVALID_TOKEN, err.message)
    );
  }
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json(
      errorResponse('Authentication token expired.', ERROR_CODES.AUTH_EXPIRED_TOKEN, err.message)
    );
  }

  // Mongoose Validation Error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(val => val.message);
    return res.status(400).json(
      errorResponse('Database validation failed.', ERROR_CODES.VALIDATION_ERROR, messages)
    );
  }

  // Mongoose Cast Error (Invalid Object ID)
  if (err.name === 'CastError') {
    return res.status(400).json(
      errorResponse('Resource not found (invalid identifier).', ERROR_CODES.USER_NOT_FOUND, err.message)
    );
  }

  const statusCode = err.statusCode || 500;
  const message = err.message || 'An internal server error occurred.';
  const code = err.code || ERROR_CODES.INTERNAL_SERVER_ERROR;

  res.status(statusCode).json(
    errorResponse(message, code, process.env.NODE_ENV === 'development' ? err.stack : null)
  );
};

export default errorHandler;
