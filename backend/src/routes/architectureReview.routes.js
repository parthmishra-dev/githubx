/**
 * @swagger
 * tags:
 *   name: ArchitectureReview
 *   description: ArchitectureReview management API
 */
const express = require("express");
const architectureReviewController = require("../controllers/architectureReview.controller");
const authMiddleware = require("../middleware/auth.middleware");

const router = express.Router();

router.use(authMiddleware);


/**
 * @swagger
 * /api/architectureReview/analyze/:repositoryId:
 *   post:
 *     summary: POST /analyze/:repositoryId
 *     tags: [ArchitectureReview]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/analyze/:repositoryId", architectureReviewController.analyzeArchitecture);

/**
 * @swagger
 * /api/architectureReview/report/:repositoryId:
 *   get:
 *     summary: GET /report/:repositoryId
 *     tags: [ArchitectureReview]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/report/:repositoryId", architectureReviewController.generateArchitectureReport);

/**
 * @swagger
 * /api/architectureReview/dependencies/:repositoryId:
 *   get:
 *     summary: GET /dependencies/:repositoryId
 *     tags: [ArchitectureReview]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/dependencies/:repositoryId", architectureReviewController.generateDependencyMap);

/**
 * @swagger
 * /api/architectureReview/debt/:repositoryId:
 *   get:
 *     summary: GET /debt/:repositoryId
 *     tags: [ArchitectureReview]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/debt/:repositoryId", architectureReviewController.analyzeTechnicalDebt);

/**
 * @swagger
 * /api/architectureReview/scalability/:repositoryId:
 *   get:
 *     summary: GET /scalability/:repositoryId
 *     tags: [ArchitectureReview]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/scalability/:repositoryId", architectureReviewController.analyzeScalability);

/**
 * @swagger
 * /api/architectureReview/health/:repositoryId:
 *   get:
 *     summary: GET /health/:repositoryId
 *     tags: [ArchitectureReview]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/health/:repositoryId", architectureReviewController.getArchitectureHealth);

/**
 * @swagger
 * /api/architectureReview/refactor/:repositoryId:
 *   post:
 *     summary: POST /refactor/:repositoryId
 *     tags: [ArchitectureReview]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/refactor/:repositoryId", architectureReviewController.generateRefactoringPlan);

/**
 * @swagger
 * /api/architectureReview/modernize/:repositoryId:
 *   post:
 *     summary: POST /modernize/:repositoryId
 *     tags: [ArchitectureReview]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/modernize/:repositoryId", architectureReviewController.generateModernizationPlan);

module.exports = router;
