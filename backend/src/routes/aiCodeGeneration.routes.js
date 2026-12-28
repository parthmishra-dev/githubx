/**
 * @swagger
 * tags:
 *   name: AiCodeGeneration
 *   description: AiCodeGeneration management API
 */
const express = require("express");
const aiCodeGenerationController = require("../controllers/aiCodeGeneration.controller");
const authMiddleware = require("../middleware/auth.middleware");

const router = express.Router();

router.use(authMiddleware);


/**
 * @swagger
 * /api/aiCodeGeneration/generate/code:
 *   post:
 *     summary: POST /generate/code
 *     tags: [AiCodeGeneration]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/generate/code", aiCodeGenerationController.generateCode);

/**
 * @swagger
 * /api/aiCodeGeneration/analyze-file:
 *   post:
 *     summary: POST /analyze-file
 *     tags: [AiCodeGeneration]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/analyze-file", aiCodeGenerationController.analyzeFile);

/**
 * @swagger
 * /api/aiCodeGeneration/generate/component:
 *   post:
 *     summary: POST /generate/component
 *     tags: [AiCodeGeneration]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/generate/component", aiCodeGenerationController.generateComponent);

/**
 * @swagger
 * /api/aiCodeGeneration/generate/schema:
 *   post:
 *     summary: POST /generate/schema
 *     tags: [AiCodeGeneration]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/generate/schema", aiCodeGenerationController.generateSchema);

/**
 * @swagger
 * /api/aiCodeGeneration/generate/api:
 *   post:
 *     summary: POST /generate/api
 *     tags: [AiCodeGeneration]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/generate/api", aiCodeGenerationController.generateApi);

/**
 * @swagger
 * /api/aiCodeGeneration/generate/test:
 *   post:
 *     summary: POST /generate/test
 *     tags: [AiCodeGeneration]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/generate/test", aiCodeGenerationController.generateTests);

/**
 * @swagger
 * /api/aiCodeGeneration/generate/readme:
 *   post:
 *     summary: POST /generate/readme
 *     tags: [AiCodeGeneration]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/generate/readme", aiCodeGenerationController.generateReadme);

/**
 * @swagger
 * /api/aiCodeGeneration/generate/workflow:
 *   post:
 *     summary: POST /generate/workflow
 *     tags: [AiCodeGeneration]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/generate/workflow", aiCodeGenerationController.generateWorkflow);

/**
 * @swagger
 * /api/aiCodeGeneration/generate/module:
 *   post:
 *     summary: POST /generate/module
 *     tags: [AiCodeGeneration]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/generate/module", aiCodeGenerationController.generateFeatureModule);

/**
 * @swagger
 * /api/aiCodeGeneration/generate/save:
 *   post:
 *     summary: POST /generate/save
 *     tags: [AiCodeGeneration]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/generate/save", aiCodeGenerationController.saveGeneratedFile);

/**
 * @swagger
 * /api/aiCodeGeneration/scan-file-bugs:
 *   post:
 *     summary: POST /scan-file-bugs
 *     tags: [AiCodeGeneration]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/scan-file-bugs", aiCodeGenerationController.scanFileBugs);

/**
 * @swagger
 * /api/aiCodeGeneration/scan-file-security:
 *   post:
 *     summary: POST /scan-file-security
 *     tags: [AiCodeGeneration]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/scan-file-security", aiCodeGenerationController.scanFileSecurity);

module.exports = router;
