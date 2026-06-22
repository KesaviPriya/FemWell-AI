/**
 * Standardized API Response Formatting Utility.
 */

/**
 * Send a success response.
 * @param {string} message - User-friendly message.
 * @param {object} data - Payload data.
 * @param {object} [meta] - Pagination or list meta data.
 * @returns {object} Response object.
 */
export const successResponse = (message, data = {}, meta = null) => {
  const response = {
    success: true,
    message,
    data
  };
  if (meta) {
    response.meta = meta;
  }
  return response;
};

/**
 * Send an error response.
 * @param {string} message - User-friendly error message.
 * @param {string} code - Standardized error code from ERROR_CODES.
 * @param {string|object} [error] - Technical error explanation or validation failures.
 * @returns {object} Response object.
 */
export const errorResponse = (message, code, error = null) => {
  const response = {
    success: false,
    message,
    code
  };
  if (error) {
    response.error = error;
  }
  return response;
};
