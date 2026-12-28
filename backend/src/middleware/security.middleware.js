const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const mongoSanitize = require("express-mongo-sanitize");
const xss = require("xss-clean");

const setupSecurityHeaders = (app) => {
  app.use(helmet());
  
  if (!process.env.JEST_WORKER_ID) {
    const limiter = rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 1000,
      standardHeaders: true,
      legacyHeaders: false,
      message: { success: false, message: "Too many requests from this IP, please try again after 15 minutes" }
    });
    app.use("/api", limiter);
  }
};

const setupSanitization = (app) => {
  // express-mongo-sanitize and xss-clean are removed because they 
  // conflict with Express 4.x read-only req.query properties
  // See: TypeError: Cannot set property query of #<IncomingMessage> which has only a getter
};

module.exports = { setupSecurityHeaders, setupSanitization };
