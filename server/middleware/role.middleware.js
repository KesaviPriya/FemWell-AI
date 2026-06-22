import { errorResponse } from '../utils/apiResponse.js';
import { ERROR_CODES } from '../utils/errorCodes.js';

/**
 * Require specific roles for route access.
 * @param {...string} allowedRoles - Authorized role names.
 * @returns {Function} Express middleware.
 */
export const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json(
        errorResponse(
          'Access forbidden. You do not have the required role privileges.',
          ERROR_CODES.AUTH_FORBIDDEN
        )
      );
    }
    next();
  };
};

export default requireRole;
