const errorMiddleware = (err, req, res, next) => {
  console.error("ERROR MESSAGE:", err.message);
  console.error("STACK:", err.stack);
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || "Internal server error",
  });
};

module.exports = errorMiddleware;
