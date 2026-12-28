/**
 * Standardized API Response Utilities
 */

/**
 * Send a standardized success response
 * @param {Object} res - Express response object
 * @param {number} statusCode - HTTP status code (default: 200)
 * @param {string} message - Success message
 * @param {Object|Array} data - Payload data
 */
exports.sendSuccess = (res, statusCode = 200, message = 'Success', data = {}) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    timestamp: new Date().toISOString()
  });
};

/**
 * Send a standardized error response
 * @param {Object} res - Express response object
 * @param {number} statusCode - HTTP status code (default: 500)
 * @param {string} message - Error message
 * @param {Array} errors - Array of specific error details/validation errors
 */
exports.sendError = (res, statusCode = 500, message = 'Internal Server Error', errors = []) => {
  return res.status(statusCode).json({
    success: false,
    message,
    errors,
    timestamp: new Date().toISOString()
  });
};

/**
 * Async handler to wrap controller functions and catch unhandled promises
 * @param {Function} fn - Controller function
 */
exports.asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch((err) => {
    console.error(`[Async Error] ${req.method} ${req.originalUrl}:`, err);
    exports.sendError(res, 500, err.message || 'Internal Server Error', [err.stack]);
  });
};
