/**
 * @swagger
 * tags:
 *   name: Branch
 *   description: Branch management API
 */
const express = require("express");

const router = express.Router();

const branchController = require("../controllers/branch.controller");

const authMiddleware = require("../middleware/auth.middleware");


/**
 * @swagger
 * /api/branch/create:
 *   post:
 *     summary: POST /create
 *     tags: [Branch]
 *     responses:
 *       200:
 *         description: Success
 */
router.post(
  "/create",
  authMiddleware,
  branchController.createBranch
);


/**
 * @swagger
 * /api/branch/repository/:repositoryId:
 *   get:
 *     summary: GET /repository/:repositoryId
 *     tags: [Branch]
 *     responses:
 *       200:
 *         description: Success
 */
router.get(
  "/repository/:repositoryId",
  authMiddleware,
  branchController.getRepositoryBranches
);


/**
 * @swagger
 * /api/branch/:branchId:
 *   delete:
 *     summary: DELETE /:branchId
 *     tags: [Branch]
 *     responses:
 *       200:
 *         description: Success
 */
router.delete(
  "/:branchId",
  authMiddleware,
  branchController.deleteBranch
);

module.exports = router;