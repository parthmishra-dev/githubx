/**
 * @swagger
 * tags:
 *   name: AiRepository
 *   description: AiRepository management API
 */
const express = require("express");
const aiRepositoryController = require("../controllers/aiRepository.controller");
const authMiddleware = require("../middleware/auth.middleware");

const router = express.Router();

router.use(authMiddleware);


/**
 * @swagger
 * /api/aiRepository/repository/chat/:repositoryId:
 *   post:
 *     summary: POST /repository/chat/:repositoryId
 *     tags: [AiRepository]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/repository/chat/:repositoryId", aiRepositoryController.chatWithRepository);

/**
 * @swagger
 * /api/aiRepository/repository/summary/:repositoryId:
 *   get:
 *     summary: GET /repository/summary/:repositoryId
 *     tags: [AiRepository]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/repository/summary/:repositoryId", aiRepositoryController.generateRepositorySummary);

/**
 * @swagger
 * /api/aiRepository/repository/architecture/:repositoryId:
 *   get:
 *     summary: GET /repository/architecture/:repositoryId
 *     tags: [AiRepository]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/repository/architecture/:repositoryId", aiRepositoryController.generateArchitectureAnalysis);

/**
 * @swagger
 * /api/aiRepository/repository/onboarding/:repositoryId:
 *   get:
 *     summary: GET /repository/onboarding/:repositoryId
 *     tags: [AiRepository]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/repository/onboarding/:repositoryId", aiRepositoryController.generateOnboardingGuide);

/**
 * @swagger
 * /api/aiRepository/repository/readme/:repositoryId:
 *   get:
 *     summary: GET /repository/readme/:repositoryId
 *     tags: [AiRepository]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/repository/readme/:repositoryId", aiRepositoryController.generateReadme);

/**
 * @swagger
 * /api/aiRepository/repository/dead-code/:repositoryId:
 *   get:
 *     summary: GET /repository/dead-code/:repositoryId
 *     tags: [AiRepository]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/repository/dead-code/:repositoryId", aiRepositoryController.detectDeadCode);

/**
 * @swagger
 * /api/aiRepository/repository/tech-stack/:repositoryId:
 *   get:
 *     summary: GET /repository/tech-stack/:repositoryId
 *     tags: [AiRepository]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/repository/tech-stack/:repositoryId", aiRepositoryController.getTechStack);

/**
 * @swagger
 * /api/aiRepository/repository/issues/:repositoryId:
 *   get:
 *     summary: GET /repository/issues/:repositoryId
 *     tags: [AiRepository]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/repository/issues/:repositoryId", aiRepositoryController.analyzeIssues);

/**
 * @swagger
 * /api/aiRepository/repository/pullrequests/:repositoryId:
 *   get:
 *     summary: GET /repository/pullrequests/:repositoryId
 *     tags: [AiRepository]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/repository/pullrequests/:repositoryId", aiRepositoryController.analyzePullRequests);

module.exports = router;
