/**
 * @swagger
 * tags:
 *   name: Merge
 *   description: Merge management API
 */
const express = require("express");

const router = express.Router();

const mergeController = require("../controllers/merge.controller");

const authMiddleware = require("../middleware/auth.middleware");


/**
 * @swagger
 * /api/merge/compare:
 *   post:
 *     summary: POST /compare
 *     tags: [Merge]
 *     responses:
 *       200:
 *         description: Success
 */
router.post(
  "/compare",
  authMiddleware,
  mergeController.compareBranches
);


/**
 * @swagger
 * /api/merge/execute:
 *   post:
 *     summary: POST /execute
 *     tags: [Merge]
 *     responses:
 *       200:
 *         description: Success
 */
router.post(
  "/execute",
  authMiddleware,
  mergeController.executeMerge
);

router.post(
  "/branches",
  authMiddleware,
  mergeController.executeMerge
);

module.exports = router;
