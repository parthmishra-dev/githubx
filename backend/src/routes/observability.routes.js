/**
 * @swagger
 * tags:
 *   name: Observability
 *   description: Observability management API
 */
const express = require("express");
const observabilityController = require("../controllers/observability.controller");
const authMiddleware = require("../middleware/auth.middleware");

const router = express.Router();

router.use(authMiddleware);


/**
 * @swagger
 * /api/observability/observability/logs:
 *   get:
 *     summary: GET /observability/logs
 *     tags: [Observability]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/observability/logs", observabilityController.getLogs);

/**
 * @swagger
 * /api/observability/observability/metrics:
 *   get:
 *     summary: GET /observability/metrics
 *     tags: [Observability]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/observability/metrics", observabilityController.getMetrics);

/**
 * @swagger
 * /api/observability/observability/traces:
 *   get:
 *     summary: GET /observability/traces
 *     tags: [Observability]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/observability/traces", observabilityController.getTraces);

/**
 * @swagger
 * /api/observability/observability/alerts:
 *   get:
 *     summary: GET /observability/alerts
 *     tags: [Observability]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/observability/alerts", observabilityController.getAlerts);

/**
 * @swagger
 * /api/observability/observability/health/:resourceId:
 *   get:
 *     summary: GET /observability/health/:resourceId
 *     tags: [Observability]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/observability/health/:resourceId", observabilityController.getHealthReport);

/**
 * @swagger
 * /api/observability/observability/performance/:serviceId:
 *   get:
 *     summary: GET /observability/performance/:serviceId
 *     tags: [Observability]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/observability/performance/:serviceId", observabilityController.getPerformanceReport);

/**
 * @swagger
 * /api/observability/observability/reliability/:serviceId:
 *   get:
 *     summary: GET /observability/reliability/:serviceId
 *     tags: [Observability]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/observability/reliability/:serviceId", observabilityController.getReliabilityReport);

/**
 * @swagger
 * /api/observability/observability/anomalies/:serviceId:
 *   get:
 *     summary: GET /observability/anomalies/:serviceId
 *     tags: [Observability]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/observability/anomalies/:serviceId", observabilityController.analyzeAnomalies);

module.exports = router;
