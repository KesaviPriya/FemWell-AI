import jwt from 'jsonwebtoken';
import { errorResponse } from '../utils/apiResponse.js';
import { ERROR_CODES } from '../utils/errorCodes.js';

/**
 * Require valid JWT authentication.
 */
export const requireAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json(
      errorResponse(
        'Access denied. No authentication token provided.',
        ERROR_CODES.AUTH_UNAUTHORIZED
      )
    );
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(
      token,
      process.env.ACCESS_TOKEN_SECRET || 'fallback_access_secret_for_dev_only'
    );
    req.user = decoded;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json(
        errorResponse(
          'Authentication token has expired.',
          ERROR_CODES.AUTH_EXPIRED_TOKEN
        )
      );
    }
    return res.status(401).json(
      errorResponse(
        'Invalid authentication token.',
        ERROR_CODES.AUTH_INVALID_TOKEN
      )
    );
  }
};

export default requireAuth;
