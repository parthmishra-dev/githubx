/**
 * @swagger
 * tags:
 *   name: CostIntelligence
 *   description: CostIntelligence management API
 */
const express = require("express");
const costIntelligenceController = require("../controllers/costIntelligence.controller");
const authMiddleware = require("../middleware/auth.middleware");

const router = express.Router();

router.use(authMiddleware);


/**
 * @swagger
 * /api/costIntelligence/costs/overview:
 *   get:
 *     summary: GET /costs/overview
 *     tags: [CostIntelligence]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/costs/overview", costIntelligenceController.getCostOverview);

/**
 * @swagger
 * /api/costIntelligence/costs/budgets:
 *   get:
 *     summary: GET /costs/budgets
 *     tags: [CostIntelligence]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/costs/budgets", costIntelligenceController.getBudgetStatus);

/**
 * @swagger
 * /api/costIntelligence/costs/forecast:
 *   get:
 *     summary: GET /costs/forecast
 *     tags: [CostIntelligence]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/costs/forecast", costIntelligenceController.getForecast);

/**
 * @swagger
 * /api/costIntelligence/costs/optimizations:
 *   get:
 *     summary: GET /costs/optimizations
 *     tags: [CostIntelligence]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/costs/optimizations", costIntelligenceController.getOptimizationRecommendations);

/**
 * @swagger
 * /api/costIntelligence/costs/chargeback:
 *   get:
 *     summary: GET /costs/chargeback
 *     tags: [CostIntelligence]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/costs/chargeback", costIntelligenceController.getChargebackReport);

/**
 * @swagger
 * /api/costIntelligence/costs/showback:
 *   get:
 *     summary: GET /costs/showback
 *     tags: [CostIntelligence]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/costs/showback", costIntelligenceController.getShowbackReport);

/**
 * @swagger
 * /api/costIntelligence/costs/analytics:
 *   get:
 *     summary: GET /costs/analytics
 *     tags: [CostIntelligence]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/costs/analytics", costIntelligenceController.getCostAnalytics);

/**
 * @swagger
 * /api/costIntelligence/costs/health:
 *   get:
 *     summary: GET /costs/health
 *     tags: [CostIntelligence]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/costs/health", costIntelligenceController.getCostHealth);

module.exports = router;
