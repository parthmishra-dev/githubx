/**
 * @swagger
 * tags:
 *   name: KnowledgeGraph
 *   description: KnowledgeGraph management API
 */
const express = require("express");
const knowledgeGraphController = require("../controllers/knowledgeGraph.controller");
const authMiddleware = require("../middleware/auth.middleware");

const router = express.Router();

router.use(authMiddleware);


/**
 * @swagger
 * /api/knowledgeGraph/build/:repositoryId:
 *   post:
 *     summary: POST /build/:repositoryId
 *     tags: [KnowledgeGraph]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/build/:repositoryId", knowledgeGraphController.buildKnowledgeGraph);

/**
 * @swagger
 * /api/knowledgeGraph/query/:repositoryId:
 *   get:
 *     summary: GET /query/:repositoryId
 *     tags: [KnowledgeGraph]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/query/:repositoryId", knowledgeGraphController.queryKnowledgeGraph);

/**
 * @swagger
 * /api/knowledgeGraph/search:
 *   get:
 *     summary: GET /search
 *     tags: [KnowledgeGraph]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/search", knowledgeGraphController.semanticSearch);

/**
 * @swagger
 * /api/knowledgeGraph/report/:repositoryId:
 *   get:
 *     summary: GET /report/:repositoryId
 *     tags: [KnowledgeGraph]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/report/:repositoryId", knowledgeGraphController.generateKnowledgeReport);

/**
 * @swagger
 * /api/knowledgeGraph/relationships/:repositoryId:
 *   get:
 *     summary: GET /relationships/:repositoryId
 *     tags: [KnowledgeGraph]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/relationships/:repositoryId", knowledgeGraphController.analyzeRelationships);

/**
 * @swagger
 * /api/knowledgeGraph/ownership/:repositoryId:
 *   get:
 *     summary: GET /ownership/:repositoryId
 *     tags: [KnowledgeGraph]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/ownership/:repositoryId", knowledgeGraphController.analyzeOwnership);

/**
 * @swagger
 * /api/knowledgeGraph/ask/:repositoryId:
 *   post:
 *     summary: POST /ask/:repositoryId
 *     tags: [KnowledgeGraph]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/ask/:repositoryId", knowledgeGraphController.answerQuestion);

/**
 * @swagger
 * /api/knowledgeGraph/health/:repositoryId:
 *   get:
 *     summary: GET /health/:repositoryId
 *     tags: [KnowledgeGraph]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/health/:repositoryId", knowledgeGraphController.getKnowledgeHealth);

module.exports = router;
