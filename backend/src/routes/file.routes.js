/**
 * @swagger
 * tags:
 *   name: File
 *   description: File management API
 */
const express = require("express");

const router = express.Router();

const authMiddleware = require(
  "../middleware/auth.middleware"
);

const {
  createRepositoryFile,
  createRepositoryFolder,
  getRepositoryFile,
  updateRepositoryFile,
  deleteRepositoryFile,
} = require(
  "../controllers/file.controller"
);

/* ========================================= */
/* CREATE FILE */
/* ========================================= */


/**
 * @swagger
 * /api/file/create:
 *   post:
 *     summary: POST /create
 *     tags: [File]
 *     responses:
 *       200:
 *         description: Success
 */
router.post(
  "/create",
  authMiddleware,
  createRepositoryFile
);


/**
 * @swagger
 * /api/file/folder:
 *   post:
 *     summary: POST /folder
 *     tags: [File]
 *     responses:
 *       200:
 *         description: Success
 */
router.post(
  "/folder",
  authMiddleware,
  createRepositoryFolder
);

/* ========================================= */
/* READ FILE */
/* ========================================= */


/**
 * @swagger
 * /api/file/:repoId/:branch:
 *   get:
 *     summary: GET /:repoId/:branch
 *     tags: [File]
 *     responses:
 *       200:
 *         description: Success
 */
router.get(
  "/:repoId/:branch",
  getRepositoryFile
);

/* ========================================= */
/* UPDATE FILE */
/* ========================================= */


/**
 * @swagger
 * /api/file/update:
 *   put:
 *     summary: PUT /update
 *     tags: [File]
 *     responses:
 *       200:
 *         description: Success
 */
router.put(
  "/update",
  authMiddleware,
  updateRepositoryFile
);

/* ========================================= */
/* DELETE FILE */
/* ========================================= */


/**
 * @swagger
 * /api/file/:repoId/:branch:
 *   delete:
 *     summary: DELETE /:repoId/:branch
 *     tags: [File]
 *     responses:
 *       200:
 *         description: Success
 */
router.delete(
  "/:repoId/:branch",
  authMiddleware,
  deleteRepositoryFile
);

module.exports = router;
