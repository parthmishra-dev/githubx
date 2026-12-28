/**
 * @swagger
 * tags:
 *   name: Environment
 *   description: Environment management API
 */
const express = require("express");
const environmentController = require("../controllers/environment.controller");
const authMiddleware = require("../middleware/auth.middleware");

const router = express.Router();

router.use(authMiddleware);


/**
 * @swagger
 * /api/environment/environments/create/:repositoryId:
 *   post:
 *     summary: POST /environments/create/:repositoryId
 *     tags: [Environment]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/environments/create/:repositoryId", environmentController.createEnvironment);

/**
 * @swagger
 * /api/environment/environments/:environmentId:
 *   put:
 *     summary: PUT /environments/:environmentId
 *     tags: [Environment]
 *     responses:
 *       200:
 *         description: Success
 */
router.put("/environments/:environmentId", environmentController.updateEnvironment);

/**
 * @swagger
 * /api/environment/environments/:environmentId:
 *   delete:
 *     summary: DELETE /environments/:environmentId
 *     tags: [Environment]
 *     responses:
 *       200:
 *         description: Success
 */
router.delete("/environments/:environmentId", environmentController.deleteEnvironment);

/**
 * @swagger
 * /api/environment/environments/variables/:environmentId:
 *   post:
 *     summary: POST /environments/variables/:environmentId
 *     tags: [Environment]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/environments/variables/:environmentId", environmentController.manageVariables);

/**
 * @swagger
 * /api/environment/environments/domains/:environmentId:
 *   post:
 *     summary: POST /environments/domains/:environmentId
 *     tags: [Environment]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/environments/domains/:environmentId", environmentController.manageDomains);

module.exports = router;
