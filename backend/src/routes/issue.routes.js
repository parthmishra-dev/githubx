/**
 * @swagger
 * tags:
 *   name: Issue
 *   description: Issue management API
 */
const express = require("express");
const issueController = require("../controllers/issue.controller");
const issueCommentController = require("../controllers/issueComment.controller");
const authMiddleware = require("../middleware/auth.middleware");

const router = express.Router();


/**
 * @swagger
 * /api/issue/create:
 *   post:
 *     summary: POST /create
 *     tags: [Issue]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/create", authMiddleware, issueController.createIssue);

/**
 * @swagger
 * /api/issue/all:
 *   get:
 *     summary: GET /all
 *     tags: [Issue]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/all", authMiddleware, issueController.getAllIssues);

/**
 * @swagger
 * /api/issue/repository/:repositoryId:
 *   get:
 *     summary: GET /repository/:repositoryId
 *     tags: [Issue]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/repository/:repositoryId", authMiddleware, issueController.getRepositoryIssues);

/**
 * @swagger
 * /api/issue/:issueId:
 *   get:
 *     summary: GET /:issueId
 *     tags: [Issue]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/:issueId", authMiddleware, issueController.getIssueById);

/**
 * @swagger
 * /api/issue/label/:issueId:
 *   post:
 *     summary: POST /label/:issueId
 *     tags: [Issue]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/label/:issueId", authMiddleware, issueController.toggleLabel);

/**
 * @swagger
 * /api/issue/update/:issueId:
 *   put:
 *     summary: PUT /update/:issueId
 *     tags: [Issue]
 *     responses:
 *       200:
 *         description: Success
 */
router.put("/update/:issueId", authMiddleware, issueController.updateIssue);

router.delete("/delete/:issueId", authMiddleware, issueController.deleteIssue);

/**
 * @swagger
 * /api/issue/assign/:issueId/:userId:
 *   patch:
 *     summary: PATCH /assign/:issueId/:userId
 *     tags: [Issue]
 *     responses:
 *       200:
 *         description: Success
 */
router.patch("/assign/:issueId/:userId", authMiddleware, issueController.assignIssue);

/**
 * @swagger
 * /api/issue/status/:issueId:
 *   patch:
 *     summary: PATCH /status/:issueId
 *     tags: [Issue]
 *     responses:
 *       200:
 *         description: Success
 */
router.patch("/status/:issueId", authMiddleware, issueController.changeStatus);

/**
 * @swagger
 * /api/issue/close/:issueId:
 *   patch:
 *     summary: PATCH /close/:issueId
 *     tags: [Issue]
 *     responses:
 *       200:
 *         description: Success
 */
router.patch("/close/:issueId", authMiddleware, issueController.closeIssue);

/**
 * @swagger
 * /api/issue/reopen/:issueId:
 *   patch:
 *     summary: PATCH /reopen/:issueId
 *     tags: [Issue]
 *     responses:
 *       200:
 *         description: Success
 */
router.patch("/reopen/:issueId", authMiddleware, issueController.reopenIssue);


/**
 * @swagger
 * /api/issue/link/pr/:issueId/:pullRequestId:
 *   patch:
 *     summary: PATCH /link/pr/:issueId/:pullRequestId
 *     tags: [Issue]
 *     responses:
 *       200:
 *         description: Success
 */
router.patch("/link/pr/:issueId/:pullRequestId", authMiddleware, issueController.linkPullRequest);

/**
 * @swagger
 * /api/issue/link/commit/:issueId/:commitId:
 *   patch:
 *     summary: PATCH /link/commit/:issueId/:commitId
 *     tags: [Issue]
 *     responses:
 *       200:
 *         description: Success
 */
router.patch("/link/commit/:issueId/:commitId", authMiddleware, issueController.linkCommit);

// Comments Sub-resources

/**
 * @swagger
 * /api/issue/comment/:issueId:
 *   post:
 *     summary: POST /comment/:issueId
 *     tags: [Issue]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/comment/:issueId", authMiddleware, issueCommentController.addComment);

/**
 * @swagger
 * /api/issue/comment/:issueId:
 *   get:
 *     summary: GET /comment/:issueId
 *     tags: [Issue]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/comment/:issueId", authMiddleware, issueCommentController.getComments);

/**
 * @swagger
 * /api/issue/comment/:commentId:
 *   delete:
 *     summary: DELETE /comment/:commentId
 *     tags: [Issue]
 *     responses:
 *       200:
 *         description: Success
 */
router.delete("/comment/:commentId", authMiddleware, issueCommentController.deleteComment);

module.exports = router;
