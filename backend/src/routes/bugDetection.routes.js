/**
 * @swagger
 * tags:
 *   name: BugDetection
 *   description: BugDetection management API
 */
const express = require("express");
const bugDetectionController = require("../controllers/bugDetection.controller");
const authMiddleware = require("../middleware/auth.middleware");

const router = express.Router();

router.use(authMiddleware);


/**
 * @swagger
 * /api/bugDetection/scan/:repositoryId:
 *   post:
 *     summary: POST /scan/:repositoryId
 *     tags: [BugDetection]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/scan/:repositoryId", bugDetectionController.scanRepository);

/**
 * @swagger
 * /api/bugDetection/security/:repositoryId:
 *   get:
 *     summary: GET /security/:repositoryId
 *     tags: [BugDetection]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/security/:repositoryId", bugDetectionController.getSecurityReport);

/**
 * @swagger
 * /api/bugDetection/performance/:repositoryId:
 *   get:
 *     summary: GET /performance/:repositoryId
 *     tags: [BugDetection]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/performance/:repositoryId", bugDetectionController.getPerformanceReport);

/**
 * @swagger
 * /api/bugDetection/architecture/:repositoryId:
 *   get:
 *     summary: GET /architecture/:repositoryId
 *     tags: [BugDetection]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/architecture/:repositoryId", bugDetectionController.getArchitectureReport);

/**
 * @swagger
 * /api/bugDetection/dead-code/:repositoryId:
 *   get:
 *     summary: GET /dead-code/:repositoryId
 *     tags: [BugDetection]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/dead-code/:repositoryId", bugDetectionController.getDeadCodeReport);

/**
 * @swagger
 * /api/bugDetection/health/:repositoryId:
 *   get:
 *     summary: GET /health/:repositoryId
 *     tags: [BugDetection]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/health/:repositoryId", bugDetectionController.getHealthReport);

/**
 * @swagger
 * /api/bugDetection/fix/:issueId:
 *   post:
 *     summary: POST /fix/:issueId
 *     tags: [BugDetection]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/fix/:issueId", bugDetectionController.generateFix);

module.exports = router;
