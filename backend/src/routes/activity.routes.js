/**
 * @swagger
 * tags:
 *   name: Activity
 *   description: Activity management API
 */
// routes/activity.router.js
const express = require("express");
const { getUserActivity, getHeatmapActivity, getRepositoryActivity } = require("../controllers/activity.controller");
const authMiddleware = require("../middleware/auth.middleware");

const router = express.Router();


/**
 * @swagger
 * /api/activity:
 *   get:
 *     summary: GET /
 *     tags: [Activity]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/", authMiddleware, getUserActivity);
router.get("/heatmap/:id", getHeatmapActivity);
router.get("/repository/:repositoryId", authMiddleware, getRepositoryActivity);

module.exports = router;
