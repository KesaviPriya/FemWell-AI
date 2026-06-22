import jwt from 'jsonwebtoken';

/**
 * Generate a new JWT access token.
 * @param {object} user - User summary (id, email, role).
 * @returns {string} Signed JWT.
 */
export const generateAccessToken = (user) => {
  return jwt.sign(
    { id: user._id, email: user.email, role: user.role },
    process.env.ACCESS_TOKEN_SECRET || 'fallback_access_secret_for_dev_only',
    { expiresIn: process.env.ACCESS_TOKEN_EXPIRY || '15m' }
  );
};

/**
 * Generate a new JWT refresh token.
 * @param {object} user - User summary (id, email, role).
 * @returns {string} Signed JWT.
 */
export const generateRefreshToken = (user) => {
  return jwt.sign(
    { id: user._id },
    process.env.REFRESH_TOKEN_SECRET || 'fallback_refresh_secret_for_dev_only',
    { expiresIn: process.env.REFRESH_TOKEN_EXPIRY || '7d' }
  );
};

/**
 * Verify a token with a specific secret.
 * @param {string} token - JWT.
 * @param {string} secret - Secret key.
 * @returns {object} Decoded payload.
 */
export const verifyToken = (token, secret) => {
  return jwt.verify(token, secret);
};
