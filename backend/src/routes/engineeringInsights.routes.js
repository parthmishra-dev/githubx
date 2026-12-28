/**
 * @swagger
 * tags:
 *   name: EngineeringInsights
 *   description: EngineeringInsights management API
 */
const express = require("express");
const engineeringInsightsController = require("../controllers/engineeringInsights.controller");
const authMiddleware = require("../middleware/auth.middleware");

const router = express.Router();

router.use(authMiddleware);


/**
 * @swagger
 * /api/engineeringInsights/repository/:repositoryId:
 *   get:
 *     summary: GET /repository/:repositoryId
 *     tags: [EngineeringInsights]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/repository/:repositoryId", engineeringInsightsController.generateRepositoryInsights);

/**
 * @swagger
 * /api/engineeringInsights/team/:teamId:
 *   get:
 *     summary: GET /team/:teamId
 *     tags: [EngineeringInsights]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/team/:teamId", engineeringInsightsController.generateTeamInsights);

/**
 * @swagger
 * /api/engineeringInsights/project/:projectId:
 *   get:
 *     summary: GET /project/:projectId
 *     tags: [EngineeringInsights]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/project/:projectId", engineeringInsightsController.generateProjectInsights);

/**
 * @swagger
 * /api/engineeringInsights/organization/:organizationId:
 *   get:
 *     summary: GET /organization/:organizationId
 *     tags: [EngineeringInsights]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/organization/:organizationId", engineeringInsightsController.generateOrganizationInsights);

/**
 * @swagger
 * /api/engineeringInsights/executive/:organizationId:
 *   get:
 *     summary: GET /executive/:organizationId
 *     tags: [EngineeringInsights]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/executive/:organizationId", engineeringInsightsController.generateExecutiveReport);

/**
 * @swagger
 * /api/engineeringInsights/forecast/:projectId:
 *   get:
 *     summary: GET /forecast/:projectId
 *     tags: [EngineeringInsights]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/forecast/:projectId", engineeringInsightsController.generateForecast);

/**
 * @swagger
 * /api/engineeringInsights/productivity/:teamId:
 *   get:
 *     summary: GET /productivity/:teamId
 *     tags: [EngineeringInsights]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/productivity/:teamId", engineeringInsightsController.generateProductivityReport);

/**
 * @swagger
 * /api/engineeringInsights/risk/:projectId:
 *   get:
 *     summary: GET /risk/:projectId
 *     tags: [EngineeringInsights]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/risk/:projectId", engineeringInsightsController.generateRiskReport);

/**
 * @swagger
 * /api/engineeringInsights/health/:repositoryId:
 *   get:
 *     summary: GET /health/:repositoryId
 *     tags: [EngineeringInsights]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/health/:repositoryId", engineeringInsightsController.getEngineeringHealth);

module.exports = router;
