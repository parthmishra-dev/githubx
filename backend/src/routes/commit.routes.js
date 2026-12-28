/**
 * @swagger
 * tags:
 *   name: Commit
 *   description: Commit management API
 */
const express = require(
  "express"
);

const router =
  express.Router();

const authMiddleware =
  require(
    "../middleware/auth.middleware"
  );

const commitController =
  require(
    "../controllers/commit.controller"
  );

// Create Commit

/**
 * @swagger
 * /api/commit/create:
 *   post:
 *     summary: POST /create
 *     tags: [Commit]
 *     responses:
 *       200:
 *         description: Success
 */
router.post(
  "/create",
  authMiddleware,
  commitController.createCommit
);

// Get Commit History

/**
 * @swagger
 * /api/commit/history/:repositoryId:
 *   get:
 *     summary: GET /history/:repositoryId
 *     tags: [Commit]
 *     responses:
 *       200:
 *         description: Success
 */
router.get(
  "/history/:repositoryId",
  authMiddleware,
  commitController.getCommitHistory
);

module.exports =
  router;