/**
 * @swagger
 * tags:
 *   name: Deployment
 *   description: Deployment management API
 */
const express = require("express");
const deploymentController = require("../controllers/deployment.controller");
const authMiddleware = require("../middleware/auth.middleware");

const router = express.Router();

router.use(authMiddleware);


/**
 * @swagger
 * /api/deployment/deployments/create/:repositoryId:
 *   post:
 *     summary: POST /deployments/create/:repositoryId
 *     tags: [Deployment]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/deployments/create/:repositoryId", deploymentController.createDeployment);

/**
 * @swagger
 * /api/deployment/deployments/redeploy/:deploymentId:
 *   post:
 *     summary: POST /deployments/redeploy/:deploymentId
 *     tags: [Deployment]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/deployments/redeploy/:deploymentId", deploymentController.createDeployment); // Maps to create for mock

/**
 * @swagger
 * /api/deployment/deployments/rollback/:deploymentId:
 *   post:
 *     summary: POST /deployments/rollback/:deploymentId
 *     tags: [Deployment]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/deployments/rollback/:deploymentId", deploymentController.rollbackDeployment);

/**
 * @swagger
 * /api/deployment/deployments/:deploymentId:
 *   get:
 *     summary: GET /deployments/:deploymentId
 *     tags: [Deployment]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/deployments/:deploymentId", deploymentController.getDeployment);

/**
 * @swagger
 * /api/deployment/deployments/history/:repositoryId:
 *   get:
 *     summary: GET /deployments/history/:repositoryId
 *     tags: [Deployment]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/deployments/history/:repositoryId", deploymentController.getDeploymentHistory);

/**
 * @swagger
 * /api/deployment/deployments/logs/:deploymentId:
 *   get:
 *     summary: GET /deployments/logs/:deploymentId
 *     tags: [Deployment]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/deployments/logs/:deploymentId", deploymentController.getBuildLogs);

/**
 * @swagger
 * /api/deployment/deployments/health/:deploymentId:
 *   get:
 *     summary: GET /deployments/health/:deploymentId
 *     tags: [Deployment]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/deployments/health/:deploymentId", deploymentController.getDeploymentHealth);

/**
 * @swagger
 * /api/deployment/deployments/release/:repositoryId:
 *   post:
 *     summary: POST /deployments/release/:repositoryId
 *     tags: [Deployment]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/deployments/release/:repositoryId", deploymentController.createRelease);

module.exports = router;
