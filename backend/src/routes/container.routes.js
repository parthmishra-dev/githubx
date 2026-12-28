/**
 * @swagger
 * tags:
 *   name: Container
 *   description: Container management API
 */
const express = require("express");
const containerController = require("../controllers/container.controller");
const authMiddleware = require("../middleware/auth.middleware");

const router = express.Router();

router.use(authMiddleware);


/**
 * @swagger
 * /api/container/containers/build/:repositoryId:
 *   post:
 *     summary: POST /containers/build/:repositoryId
 *     tags: [Container]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/containers/build/:repositoryId", containerController.buildContainer);

/**
 * @swagger
 * /api/container/containers/deploy/:containerId:
 *   post:
 *     summary: POST /containers/deploy/:containerId
 *     tags: [Container]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/containers/deploy/:containerId", containerController.deployContainer);

/**
 * @swagger
 * /api/container/containers/:containerId:
 *   get:
 *     summary: GET /containers/:containerId
 *     tags: [Container]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/containers/:containerId", containerController.getContainer);

/**
 * @swagger
 * /api/container/containers/:containerId:
 *   delete:
 *     summary: DELETE /containers/:containerId
 *     tags: [Container]
 *     responses:
 *       200:
 *         description: Success
 */
router.delete("/containers/:containerId", containerController.deleteContainer);

/**
 * @swagger
 * /api/container/containers/logs/:containerId:
 *   get:
 *     summary: GET /containers/logs/:containerId
 *     tags: [Container]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/containers/logs/:containerId", containerController.getContainerLogs);

module.exports = router;
