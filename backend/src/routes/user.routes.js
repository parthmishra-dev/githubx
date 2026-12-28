/**
 * @swagger
 * tags:
 *   name: User
 *   description: User management API
 */
// routes/user.router.js

const express = require("express");
const router = express.Router();

const {
  signup,
  login,
  getAllUsers,
  getUserProfile,
  updateUserProfile,
  deleteUserProfile,
  toggleFollowUser,
  getFollowersCount,
  getUserSocialStats,
} = require("../controllers/user.controller");

const authMiddleware = require("../middleware/auth.middleware");

/* AUTH */

/**
 * @swagger
 * /api/user/signup:
 *   post:
 *     summary: POST /signup
 *     tags: [User]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/signup", signup);

/**
 * @swagger
 * /api/user/login:
 *   post:
 *     summary: POST /login
 *     tags: [User]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/login", login);

/* USERS */

/**
 * @swagger
 * /api/user/allUsers:
 *   get:
 *     summary: GET /allUsers
 *     tags: [User]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/allUsers", getAllUsers);

/**
 * @swagger
 * /api/user/userProfile/:id:
 *   get:
 *     summary: GET /userProfile/:id
 *     tags: [User]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/userProfile/:id", getUserProfile);

/**
 * @swagger
 * /api/user/updateProfile/:id:
 *   put:
 *     summary: PUT /updateProfile/:id
 *     tags: [User]
 *     responses:
 *       200:
 *         description: Success
 */
router.put("/updateProfile/:id", authMiddleware, updateUserProfile);

/**
 * @swagger
 * /api/user/deleteProfile/:id:
 *   delete:
 *     summary: DELETE /deleteProfile/:id
 *     tags: [User]
 *     responses:
 *       200:
 *         description: Success
 */
router.delete("/deleteProfile/:id", authMiddleware, deleteUserProfile);

/**
 * @swagger
 * /api/user/follow/:id:
 *   post:
 *     summary: POST /follow/:id
 *     tags: [User]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/follow/:id", authMiddleware, toggleFollowUser);

/**
 * @swagger
 * /api/user/followers/:id:
 *   get:
 *     summary: GET /followers/:id
 *     tags: [User]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/followers/:id", getFollowersCount);

/**
 * @swagger
 * /api/user/social/:id:
 *   get:
 *     summary: GET /social/:id
 *     tags: [User]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/social/:id", getUserSocialStats);

module.exports = router;
