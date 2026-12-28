/**
 * @swagger
 * tags:
 *   name: Review
 *   description: Review management API
 */
const express = require("express");
const reviewController = require("../controllers/review.controller");
const authMiddleware = require("../middleware/auth.middleware");

const router = express.Router();

router.post("/analyze", authMiddleware, reviewController.analyzePullRequest);

/**
 * @swagger
 * /api/review/pull-request/:prId:
 *   post:
 *     summary: POST /pull-request/:prId
 *     tags: [Review]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/pull-request/:prId", authMiddleware, reviewController.reviewPullRequest);

/**
 * @swagger
 * /api/review/pull-request/:prId:
 *   get:
 *     summary: GET /pull-request/:prId
 *     tags: [Review]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/pull-request/:prId", authMiddleware, reviewController.getPullRequestReviews);

/**
 * @swagger
 * /api/review/:reviewId:
 *   get:
 *     summary: GET /:reviewId
 *     tags: [Review]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/:reviewId", authMiddleware, reviewController.getReviewById);

/**
 * @swagger
 * /api/review/regenerate/:reviewId:
 *   post:
 *     summary: POST /regenerate/:reviewId
 *     tags: [Review]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/regenerate/:reviewId", authMiddleware, reviewController.regenerateReview);

module.exports = router;
