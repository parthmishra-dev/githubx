/**
 * @swagger
 * tags:
 *   name: Notification
 *   description: Notification management API
 */
const express = require("express");
const notificationController = require("../controllers/notification.controller");
const authMiddleware = require("../middleware/auth.middleware");

const router = express.Router();

router.use(authMiddleware);

// Base notification management

/**
 * @swagger
 * /api/notification:
 *   get:
 *     summary: GET /
 *     tags: [Notification]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/", notificationController.getNotifications);

/**
 * @swagger
 * /api/notification/:notificationId:
 *   delete:
 *     summary: DELETE /:notificationId
 *     tags: [Notification]
 *     responses:
 *       200:
 *         description: Success
 */
router.delete("/:notificationId", notificationController.deleteNotification);

// Read/unread toggles

/**
 * @swagger
 * /api/notification/read-all:
 *   patch:
 *     summary: PATCH /read-all
 *     tags: [Notification]
 *     responses:
 *       200:
 *         description: Success
 */
router.patch("/read-all", notificationController.markAllRead);

router.post("/read", notificationController.markAllRead);

/**
 * @swagger
 * /api/notification/read/:notificationId:
 *   patch:
 *     summary: PATCH /read/:notificationId
 *     tags: [Notification]
 *     responses:
 *       200:
 *         description: Success
 */
router.patch("/read/:notificationId", notificationController.markRead);

/**
 * @swagger
 * /api/notification/unread/:notificationId:
 *   patch:
 *     summary: PATCH /unread/:notificationId
 *     tags: [Notification]
 *     responses:
 *       200:
 *         description: Success
 */
router.patch("/unread/:notificationId", notificationController.markUnread);

/**
 * @swagger
 * /api/notification/archive/:notificationId:
 *   patch:
 *     summary: PATCH /archive/:notificationId
 *     tags: [Notification]
 *     responses:
 *       200:
 *         description: Success
 */
router.patch("/archive/:notificationId", notificationController.archiveNotification);

// Activity feed

/**
 * @swagger
 * /api/notification/activity:
 *   get:
 *     summary: GET /activity
 *     tags: [Notification]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/activity", notificationController.getActivityFeed);

// Watch functionality

/**
 * @swagger
 * /api/notification/watch/:repositoryId:
 *   post:
 *     summary: POST /watch/:repositoryId
 *     tags: [Notification]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/watch/:repositoryId", notificationController.watchRepository);

/**
 * @swagger
 * /api/notification/watch/:repositoryId:
 *   delete:
 *     summary: DELETE /watch/:repositoryId
 *     tags: [Notification]
 *     responses:
 *       200:
 *         description: Success
 */
router.delete("/watch/:repositoryId", notificationController.unwatchRepository);

// Preferences

/**
 * @swagger
 * /api/notification/preferences:
 *   get:
 *     summary: GET /preferences
 *     tags: [Notification]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/preferences", notificationController.getPreferences);

/**
 * @swagger
 * /api/notification/preferences:
 *   patch:
 *     summary: PATCH /preferences
 *     tags: [Notification]
 *     responses:
 *       200:
 *         description: Success
 */
router.patch("/preferences", notificationController.updatePreferences);

module.exports = router;
