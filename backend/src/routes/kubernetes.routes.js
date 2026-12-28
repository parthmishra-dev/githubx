/**
 * @swagger
 * tags:
 *   name: Kubernetes
 *   description: Kubernetes management API
 */
const express = require("express");
const kubernetesController = require("../controllers/kubernetes.controller");
const authMiddleware = require("../middleware/auth.middleware");

const router = express.Router();

router.use(authMiddleware);


/**
 * @swagger
 * /api/kubernetes/kubernetes/deployments/:clusterId:
 *   post:
 *     summary: POST /kubernetes/deployments/:clusterId
 *     tags: [Kubernetes]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/kubernetes/deployments/:clusterId", kubernetesController.createDeployment);

/**
 * @swagger
 * /api/kubernetes/kubernetes/deployments/:deploymentId:
 *   put:
 *     summary: PUT /kubernetes/deployments/:deploymentId
 *     tags: [Kubernetes]
 *     responses:
 *       200:
 *         description: Success
 */
router.put("/kubernetes/deployments/:deploymentId", kubernetesController.updateDeployment);

/**
 * @swagger
 * /api/kubernetes/kubernetes/deployments/:deploymentId:
 *   delete:
 *     summary: DELETE /kubernetes/deployments/:deploymentId
 *     tags: [Kubernetes]
 *     responses:
 *       200:
 *         description: Success
 */
router.delete("/kubernetes/deployments/:deploymentId", kubernetesController.deleteDeployment);

/**
 * @swagger
 * /api/kubernetes/kubernetes/clusters/:clusterId:
 *   get:
 *     summary: GET /kubernetes/clusters/:clusterId
 *     tags: [Kubernetes]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/kubernetes/clusters/:clusterId", kubernetesController.getCluster);

/**
 * @swagger
 * /api/kubernetes/kubernetes/clusters/health/:clusterId:
 *   get:
 *     summary: GET /kubernetes/clusters/health/:clusterId
 *     tags: [Kubernetes]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/kubernetes/clusters/health/:clusterId", kubernetesController.getClusterHealth);

/**
 * @swagger
 * /api/kubernetes/kubernetes/autoscaling/:deploymentId:
 *   post:
 *     summary: POST /kubernetes/autoscaling/:deploymentId
 *     tags: [Kubernetes]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/kubernetes/autoscaling/:deploymentId", kubernetesController.configureAutoscaling);

module.exports = router;
