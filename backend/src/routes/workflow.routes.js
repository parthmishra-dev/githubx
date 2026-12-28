/**
 * @swagger
 * tags:
 *   name: Workflow
 *   description: Workflow management API
 */
const express = require("express");
const workflowController = require("../controllers/workflow.controller");
const authMiddleware = require("../middleware/auth.middleware");

const router = express.Router();


/**
 * @swagger
 * /api/workflow/create:
 *   post:
 *     summary: POST /create
 *     tags: [Workflow]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/create", authMiddleware, workflowController.createWorkflow);

/**
 * @swagger
 * /api/workflow/execute/:workflowId:
 *   post:
 *     summary: POST /execute/:workflowId
 *     tags: [Workflow]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/execute/:workflowId", authMiddleware, workflowController.executeWorkflow);

/**
 * @swagger
 * /api/workflow/cancel/:workflowId:
 *   post:
 *     summary: POST /cancel/:workflowId
 *     tags: [Workflow]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/cancel/:workflowId", authMiddleware, workflowController.cancelWorkflow);

/**
 * @swagger
 * /api/workflow/:workflowId:
 *   get:
 *     summary: GET /:workflowId
 *     tags: [Workflow]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/:workflowId", authMiddleware, workflowController.getWorkflowById);

/**
 * @swagger
 * /api/workflow/repository/:repositoryId:
 *   get:
 *     summary: GET /repository/:repositoryId
 *     tags: [Workflow]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/repository/:repositoryId", authMiddleware, workflowController.getRepositoryWorkflows);

module.exports = router;
