/**
 * @swagger
 * tags:
 *   name: PullRequest
 *   description: PullRequest management API
 */
const express = require("express");

const router = express.Router();

const pullRequestController = require("../controllers/pullRequest.controller");

const authMiddleware = require("../middleware/auth.middleware");


/**
 * @swagger
 * /api/pullRequest/create:
 *   post:
 *     summary: POST /create
 *     tags: [PullRequest]
 *     responses:
 *       200:
 *         description: Success
 */
router.post(
  "/create",
  authMiddleware,
  pullRequestController.createPullRequest
);


/**
 * @swagger
 * /api/pullRequest/repository/:repositoryId:
 *   get:
 *     summary: GET /repository/:repositoryId
 *     tags: [PullRequest]
 *     responses:
 *       200:
 *         description: Success
 */
router.get(
  "/repository/:repositoryId",
  authMiddleware,
  pullRequestController.getRepositoryPRs
);


/**
 * @swagger
 * /api/pullRequest/:prId:
 *   get:
 *     summary: GET /:prId
 *     tags: [PullRequest]
 *     responses:
 *       200:
 *         description: Success
 */
router.get(
  "/:prId",
  authMiddleware,
  pullRequestController.getPullRequestById
);


/**
 * @swagger
 * /api/pullRequest/review/:prId:
 *   post:
 *     summary: POST /review/:prId
 *     tags: [PullRequest]
 *     responses:
 *       200:
 *         description: Success
 */
router.post(
  "/review/:prId",
  authMiddleware,
  pullRequestController.submitReview
);


/**
 * @swagger
 * /api/pullRequest/comment/:prId:
 *   post:
 *     summary: POST /comment/:prId
 *     tags: [PullRequest]
 *     responses:
 *       200:
 *         description: Success
 */
router.post(
  "/comment/:prId",
  authMiddleware,
  pullRequestController.addComment
);


/**
 * @swagger
 * /api/pullRequest/merge/:prId:
 *   post:
 *     summary: POST /merge/:prId
 *     tags: [PullRequest]
 *     responses:
 *       200:
 *         description: Success
 */
router.post(
  "/merge/:prId",
  authMiddleware,
  pullRequestController.mergePullRequest
);


/**
 * @swagger
 * /api/pullRequest/close/:prId:
 *   patch:
 *     summary: PATCH /close/:prId
 *     tags: [PullRequest]
 *     responses:
 *       200:
 *         description: Success
 */
router.patch(
  "/close/:prId",
  authMiddleware,
  pullRequestController.closePullRequest
);


/**
 * @swagger
 * /api/pullRequest/reopen/:prId:
 *   patch:
 *     summary: PATCH /reopen/:prId
 *     tags: [PullRequest]
 *     responses:
 *       200:
 *         description: Success
 */
router.patch(
  "/reopen/:prId",
  authMiddleware,
  pullRequestController.reopenPullRequest
);

/**
 * @swagger
 * /api/pullRequest/diff/:prId:
 *   get:
 *     summary: GET /diff/:prId
 *     tags: [PullRequest]
 *     responses:
 *       200:
 *         description: Success
 */
router.get(
  "/diff/:prId",
  authMiddleware,
  pullRequestController.getPullRequestDiff
);

module.exports = router;