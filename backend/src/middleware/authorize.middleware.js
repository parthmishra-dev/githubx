// middleware/authorizeMiddleware.js

const authorizeMiddleware = (...roles) => {
  return async (req, res, next) => {
    try {
      /* authMiddleware must run first */

      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized request",
        });
      }

      /* Future role support:
         admin, maintainer, owner
      */

      if (!roles || roles.length === 0) {
        return next();
      }

      const userRole = req.user.role || "user";

      if (!roles.includes(userRole)) {
        return res.status(403).json({
          success: false,
          message: "Forbidden access",
        });
      }

      next();
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Authorization failed",
      });
    }
  };
};

module.exports = authorizeMiddleware;