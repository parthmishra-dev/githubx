const validationMiddleware = (validator) => (req, res, next) => {
  if (!validator) return next();

  const result = validator(req);
  if (result === true || !result) return next();

  return res.status(400).json({
    success: false,
    message: result.message || "Validation failed",
  });
};

module.exports = validationMiddleware;
