const responseFormatter = (req, res, next) => {
  // Store the original res.json and res.send
  const originalJson = res.json;

  // Override res.json to standardize the format
  res.json = function (body) {
    if (res.headersSent) {
      return originalJson.call(this, body);
    }

    // Determine success based on status code
    const isSuccess = res.statusCode >= 200 && res.statusCode < 300;

    // Check if the body is already formatted (to prevent double formatting)
    if (body && typeof body === "object" && ("success" in body || "message" in body || "data" in body || "errors" in body)) {
      // It might be formatted manually, but let's strictly format it
      const formattedBody = {
        success: body.success !== undefined ? body.success : isSuccess,
        message: body.message || (isSuccess ? "Request successful" : "An error occurred"),
        data: body.data !== undefined ? body.data : (isSuccess ? body : null),
        errors: body.errors || (isSuccess ? null : (body.message ? [body.message] : ["Unknown error"])),
        timestamp: new Date().toISOString()
      };
      
      // If original body had 'token', make sure it's in data (auth routes edge case)
      if (body.token && !formattedBody.data?.token) {
        if (!formattedBody.data) formattedBody.data = {};
        formattedBody.data.token = body.token;
        formattedBody.data.user = body.user;
      }

      return originalJson.call(this, formattedBody);
    }

    // Default formatting
    const formattedBody = {
      success: isSuccess,
      message: isSuccess ? "Request successful" : "An error occurred",
      data: isSuccess ? body : null,
      errors: isSuccess ? null : [body],
      timestamp: new Date().toISOString()
    };

    return originalJson.call(this, formattedBody);
  };

  next();
};

module.exports = responseFormatter;
