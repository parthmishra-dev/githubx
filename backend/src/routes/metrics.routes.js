const express = require("express");
const metricsController = require("../controllers/metrics.controller");
const authMiddleware = require("../middleware/auth.middleware");

const router = express.Router();

// Get real-time metrics
router.get("/api", authMiddleware, metricsController.getApiMetrics);

module.exports = router;
