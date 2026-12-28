/**
 * @swagger
 * tags:
 *   name: ReleaseManagement
 *   description: ReleaseManagement management API
 */
const express = require("express");
const releaseManagementController = require("../controllers/releaseManagement.controller");
const authMiddleware = require("../middleware/auth.middleware");

const router = express.Router();

router.use(authMiddleware);


/**
 * @swagger
 * /api/releaseManagement/releases/create:
 *   post:
 *     summary: POST /releases/create
 *     tags: [ReleaseManagement]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/releases/create", releaseManagementController.createRelease);

/**
 * @swagger
 * /api/releaseManagement/releases/analytics:
 *   get:
 *     summary: GET /releases/analytics
 *     tags: [ReleaseManagement]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/releases/analytics", releaseManagementController.getReleaseAnalytics);

/**
 * @swagger
 * /api/releaseManagement/releases/risk/:releaseId:
 *   get:
 *     summary: GET /releases/risk/:releaseId
 *     tags: [ReleaseManagement]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/releases/risk/:releaseId", releaseManagementController.generateRiskReport);

/**
 * @swagger
 * /api/releaseManagement/releases/verification/:releaseId:
 *   get:
 *     summary: GET /releases/verification/:releaseId
 *     tags: [ReleaseManagement]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/releases/verification/:releaseId", releaseManagementController.generateVerificationReport);

/**
 * @swagger
 * /api/releaseManagement/releases/approve/:releaseId:
 *   post:
 *     summary: POST /releases/approve/:releaseId
 *     tags: [ReleaseManagement]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/releases/approve/:releaseId", releaseManagementController.approveRelease);

/**
 * @swagger
 * /api/releaseManagement/releases/schedule/:releaseId:
 *   post:
 *     summary: POST /releases/schedule/:releaseId
 *     tags: [ReleaseManagement]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/releases/schedule/:releaseId", releaseManagementController.scheduleRelease);

/**
 * @swagger
 * /api/releaseManagement/releases/:releaseId:
 *   get:
 *     summary: GET /releases/:releaseId
 *     tags: [ReleaseManagement]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/releases/:releaseId", releaseManagementController.getRelease);

/**
 * @swagger
 * /api/releaseManagement/releases/:releaseId:
 *   put:
 *     summary: PUT /releases/:releaseId
 *     tags: [ReleaseManagement]
 *     responses:
 *       200:
 *         description: Success
 */
router.put("/releases/:releaseId", releaseManagementController.updateRelease);

module.exports = router;
