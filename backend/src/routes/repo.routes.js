/**
 * @swagger
 * tags:
 *   name: Repo
 *   description: Repo management API
 */
// routes/repo.routes.js

const express = require("express");

const router = express.Router();

const {
  createRepository,
  getAllRepositories,
  fetchRepositoryById,
  fetchRepositoryTree,
  fetchRepositoryByName,
  fetchRepositoryForCurrentUser,
  updateRepositoryById,
  toggleVisibilityById,
  deleteRepositoryById,
  toggleStarRepository,
  forkRepository,
  archiveRepository,
  transferOwnership,
  fetchRepositoryStatistics,
  getRepoTemplates,
} = require("../controllers/repo.controller");

const authMiddleware = require(
  "../middleware/auth.middleware"
);

/* ========================================= */
/* PUBLIC ROUTES */
/* ========================================= */


/**
 * @swagger
 * /api/repo/repo/all:
 *   get:
 *     summary: GET /repo/all
 *     tags: [Repo]
 *     responses:
 *       200:
 *         description: Success
 */
router.get(
  "/repo/all",
  getAllRepositories
);


/**
 * @swagger
 * /api/repo/repo/name/:name:
 *   get:
 *     summary: GET /repo/name/:name
 *     tags: [Repo]
 *     responses:
 *       200:
 *         description: Success
 */
router.get(
  "/repo/name/:name",
  fetchRepositoryByName
);


/**
 * @swagger
 * /api/repo/repo/user/:userID:
 *   get:
 *     summary: GET /repo/user/:userID
 *     tags: [Repo]
 *     responses:
 *       200:
 *         description: Success
 */
router.get(
  "/repo/user/:userID",
  fetchRepositoryForCurrentUser
);

/*
IMPORTANT:
Specific routes must come before dynamic routes
*/


/**
 * @swagger
 * /api/repo/repo/:id/tree:
 *   get:
 *     summary: GET /repo/:id/tree
 *     tags: [Repo]
 *     responses:
 *       200:
 *         description: Success
 */
router.get(
  "/repo/:id/tree",
  fetchRepositoryTree
);

router.get(
  "/repo/:id/stats",
  fetchRepositoryStatistics
);

router.get(
  "/repo/:id/templates",
  getRepoTemplates
);


/**
 * @swagger
 * /api/repo/repo/:id:
 *   get:
 *     summary: GET /repo/:id
 *     tags: [Repo]
 *     responses:
 *       200:
 *         description: Success
 */
router.get(
  "/repo/:id",
  fetchRepositoryById
);

/* ========================================= */
/* PROTECTED ROUTES */
/* ========================================= */


/**
 * @swagger
 * /api/repo/repo/create:
 *   post:
 *     summary: POST /repo/create
 *     tags: [Repo]
 *     responses:
 *       200:
 *         description: Success
 */
router.post(
  "/repo/create",
  authMiddleware,
  createRepository
);


/**
 * @swagger
 * /api/repo/repo/update/:id:
 *   put:
 *     summary: PUT /repo/update/:id
 *     tags: [Repo]
 *     responses:
 *       200:
 *         description: Success
 */
router.put(
  "/repo/update/:id",
  authMiddleware,
  updateRepositoryById
);


/**
 * @swagger
 * /api/repo/repo/visibility/:id:
 *   patch:
 *     summary: PATCH /repo/visibility/:id
 *     tags: [Repo]
 *     responses:
 *       200:
 *         description: Success
 */
router.patch(
  "/repo/visibility/:id",
  authMiddleware,
  toggleVisibilityById
);


/**
 * @swagger
 * /api/repo/repo/visibility/:id:
 *   put:
 *     summary: PUT /repo/visibility/:id
 *     tags: [Repo]
 *     responses:
 *       200:
 *         description: Success
 */
router.put(
  "/repo/visibility/:id",
  authMiddleware,
  toggleVisibilityById
);


/**
 * @swagger
 * /api/repo/repo/delete/:id:
 *   delete:
 *     summary: DELETE /repo/delete/:id
 *     tags: [Repo]
 *     responses:
 *       200:
 *         description: Success
 */
router.delete(
  "/repo/delete/:id",
  authMiddleware,
  deleteRepositoryById
);


/**
 * @swagger
 * /api/repo/repo/star/:id:
 *   post:
 *     summary: POST /repo/star/:id
 *     tags: [Repo]
 *     responses:
 *       200:
 *         description: Success
 */
router.post(
  "/repo/star/:id",
  authMiddleware,
  toggleStarRepository
);


/**
 * @swagger
 * /api/repo/repo/fork/:id:
 *   post:
 *     summary: POST /repo/fork/:id
 *     tags: [Repo]
 *     responses:
 *       200:
 *         description: Success
 */
router.post(
  "/repo/fork/:id",
  authMiddleware,
  forkRepository
);

router.post(
  "/repo/archive/:id",
  authMiddleware,
  archiveRepository
);

router.post(
  "/repo/transfer/:id",
  authMiddleware,
  transferOwnership
);

module.exports = router;
