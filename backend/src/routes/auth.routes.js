/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: Auth management API
 */
const express = require("express");
const { signup, login } = require("../controllers/auth.controller");
const { getMe } = require("../controllers/user.controller");
const authMiddleware = require("../middleware/auth.middleware");

const router = express.Router();


/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: POST /register
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/register", signup);

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: POST /login
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/login", login);

/**
 * @swagger
 * /api/auth/me:
 *   get:
 *     summary: GET /me - Get current authenticated user
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Current user profile
 */
router.get("/me", authMiddleware, getMe);

module.exports = router;
