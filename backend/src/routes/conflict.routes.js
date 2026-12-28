/**
 * @swagger
 * tags:
 *   name: Conflict
 *   description: Conflict management API
 */
const express = require("express");

const router = express.Router();

const conflictController = require("../controllers/conflict.controller");

const authMiddleware = require("../middleware/auth.middleware");


/**
 * @swagger
 * /api/conflict/detect:
 *   post:
 *     summary: POST /detect
 *     tags: [Conflict]
 *     responses:
 *       200:
 *         description: Success
 */
router.post(
  "/detect",
  authMiddleware,
  conflictController.detectConflicts
);


/**
 * @swagger
 * /api/conflict/generate:
 *   post:
 *     summary: POST /generate
 *     tags: [Conflict]
 *     responses:
 *       200:
 *         description: Success
 */
router.post(
  "/generate",
  authMiddleware,
  conflictController.generateConflict
);


/**
 * @swagger
 * /api/conflict/resolve:
 *   post:
 *     summary: POST /resolve
 *     tags: [Conflict]
 *     responses:
 *       200:
 *         description: Success
 */
router.post(
  "/resolve",
  authMiddleware,
  conflictController.resolveConflict
);


/**
 * @swagger
 * /api/conflict/finalize:
 *   post:
 *     summary: POST /finalize
 *     tags: [Conflict]
 *     responses:
 *       200:
 *         description: Success
 */
router.post(
  "/finalize",
  authMiddleware,
  conflictController.finalizeMerge
);

module.exports = router;