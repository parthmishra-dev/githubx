/**
 * @swagger
 * tags:
 *   name: Analytics
 *   description: Analytics management API
 */
const express = require("express");
const analyticsController = require("../controllers/analytics.controller");
const authMiddleware = require("../middleware/auth.middleware");

const router = express.Router();


/**
 * @swagger
 * /api/analytics/repository/:repositoryId:
 *   get:
 *     summary: GET /repository/:repositoryId
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/repository/:repositoryId", authMiddleware, analyticsController.getRepositoryAnalytics);

/**
 * @swagger
 * /api/analytics/contributors/:repositoryId:
 *   get:
 *     summary: GET /contributors/:repositoryId
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/contributors/:repositoryId", authMiddleware, analyticsController.getContributorAnalytics);

/**
 * @swagger
 * /api/analytics/workflows/:repositoryId:
 *   get:
 *     summary: GET /workflows/:repositoryId
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/workflows/:repositoryId", authMiddleware, analyticsController.getWorkflowAnalytics);

/**
 * @swagger
 * /api/analytics/insights/:repositoryId:
 *   get:
 *     summary: GET /insights/:repositoryId
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/insights/:repositoryId", authMiddleware, analyticsController.getAIInsights);

/**
 * @swagger
 * /api/analytics/system:
 *   get:
 *     summary: GET /system
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/system", authMiddleware, analyticsController.getSystemMonitoring);

module.exports = router;
