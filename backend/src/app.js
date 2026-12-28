const express = require("express");
const cors = require("cors");
const http = require("http");

const connectDB = require("./config/db");
const configureSocket = require("./socket/socket.server");

const routes = require("./routes/index.routes");

const errorMiddleware = require("./middleware/error.middleware");
const { setupSecurityHeaders, setupSanitization } = require("./middleware/security.middleware");
const responseFormatter = require("./middleware/responseFormatter.middleware");
const { metricsMiddleware } = require("./middleware/metrics");

const createApp = (io = null) => {
  const app = express();

  // =========================
  // Security Hardening (Headers & Rate Limit)
  // =========================
  setupSecurityHeaders(app);

  // =========================
  // Global Response Formatter
  // =========================
  app.use(responseFormatter);

  // =========================
  // API Metrics Middleware
  // =========================
  app.use(metricsMiddleware);

  // =========================
  // CORS Configuration
  // =========================
  app.use(
    cors({
      origin: process.env.CLIENT_URL || "*",
      credentials: true,
    })
  );

  // =========================
  // Body Parsers
  // =========================
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // =========================
  // Security Hardening (Sanitization)
  // =========================
  setupSanitization(app);

  // =========================
  // Health Check Route
  // =========================
  app.get("/", (req, res) => {
    res.status(200).json({
      success: true,
      message: "GitHub Clone API Running 🚀",
    });
  });

  // =========================
  // Socket.IO Injection
  // =========================
  app.use((req, res, next) => {
    req.io = req.app.get("io") || io;
    next();
  });

  // =========================
  // API Documentation (Swagger)
  // =========================
  const swaggerUi = require("swagger-ui-express");
  const swaggerDocs = require("./config/swagger");
  app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerDocs));

  // =========================
  // Main Routes
  // =========================
  app.use("/", routes);

  // =========================
  // Global Error Middleware
  // =========================
  app.use(errorMiddleware);

  return app;
};

const startServer = async () => {
  try {
    // =========================
    // Database Connection
    // =========================
    await connectDB();

    const PORT = process.env.PORT || 3000;

    // =========================
    // Create Express App
    // =========================
    const app = createApp();

    // =========================
    // Create HTTP Server
    // =========================
    const server = http.createServer(app);

    // =========================
    // Configure Socket.IO
    // =========================
    const io = configureSocket(server);

    app.set("io", io);

    // =========================
    // Start Server
    // =========================
    server.listen(PORT, () => {
      console.log(`🚀 Server running on PORT ${PORT}`);
    });

    return server;
  } catch (error) {
    console.error("❌ Server Startup Failed:", error.message);
    process.exit(1);
  }
};

module.exports = {
  createApp,
  startServer,
};
