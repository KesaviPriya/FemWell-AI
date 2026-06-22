/**
 * Express Controller wrapper to handle async errors.
 * Eliminates try-catch blocks and redirects failures to error middleware.
 * @param {Function} fn - Async controller function.
 * @returns {Function} Express middleware.
 */
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

export default asyncHandler;
