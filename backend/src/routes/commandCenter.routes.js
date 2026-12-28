/**
 * @swagger
 * tags:
 *   name: CommandCenter
 *   description: CommandCenter management API
 */
const express = require("express");
const commandCenterController = require("../controllers/commandCenter.controller");
const authMiddleware = require("../middleware/auth.middleware");

const router = express.Router();

router.use(authMiddleware);


/**
 * @swagger
 * /api/commandCenter/command-center/overview:
 *   get:
 *     summary: GET /command-center/overview
 *     tags: [CommandCenter]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/command-center/overview", commandCenterController.getPlatformOverview);

/**
 * @swagger
 * /api/commandCenter/command-center/executive:
 *   get:
 *     summary: GET /command-center/executive
 *     tags: [CommandCenter]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/command-center/executive", commandCenterController.getExecutiveDashboard);

/**
 * @swagger
 * /api/commandCenter/command-center/operations:
 *   get:
 *     summary: GET /command-center/operations
 *     tags: [CommandCenter]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/command-center/operations", commandCenterController.getOperationalDashboard);

/**
 * @swagger
 * /api/commandCenter/command-center/security:
 *   get:
 *     summary: GET /command-center/security
 *     tags: [CommandCenter]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/command-center/security", commandCenterController.getSecurityDashboard);

/**
 * @swagger
 * /api/commandCenter/command-center/compliance:
 *   get:
 *     summary: GET /command-center/compliance
 *     tags: [CommandCenter]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/command-center/compliance", commandCenterController.getComplianceDashboard);

/**
 * @swagger
 * /api/commandCenter/command-center/financial:
 *   get:
 *     summary: GET /command-center/financial
 *     tags: [CommandCenter]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/command-center/financial", commandCenterController.getFinancialDashboard);

/**
 * @swagger
 * /api/commandCenter/command-center/kpis:
 *   get:
 *     summary: GET /command-center/kpis
 *     tags: [CommandCenter]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/command-center/kpis", commandCenterController.getKPIReport);

/**
 * @swagger
 * /api/commandCenter/command-center/health:
 *   get:
 *     summary: GET /command-center/health
 *     tags: [CommandCenter]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/command-center/health", commandCenterController.getEnterpriseHealth);

/**
 * @swagger
 * /api/commandCenter/command-center/reports/executive:
 *   post:
 *     summary: POST /command-center/reports/executive
 *     tags: [CommandCenter]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/command-center/reports/executive", commandCenterController.generateExecutiveReport);

module.exports = router;
