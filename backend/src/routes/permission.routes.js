/**
 * @swagger
 * tags:
 *   name: Permission
 *   description: Permission management API
 */
const express = require("express");
const permissionController = require("../controllers/permission.controller");
const authMiddleware = require("../middleware/auth.middleware");

// In a real system, you'd wrap these routes with a check ensuring the requester is a Repo Admin or Org Owner
// e.g. const rbacMiddleware = require("../middleware/rbac.middleware");

const router = express.Router();


/**
 * @swagger
 * /api/permission/assign:
 *   post:
 *     summary: POST /assign
 *     tags: [Permission]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/assign", authMiddleware, permissionController.assignPermission);

/**
 * @swagger
 * /api/permission/revoke/:permissionId:
 *   delete:
 *     summary: DELETE /revoke/:permissionId
 *     tags: [Permission]
 *     responses:
 *       200:
 *         description: Success
 */
router.delete("/revoke/:permissionId", authMiddleware, permissionController.revokePermission);


/**
 * @swagger
 * /api/permission/repository/:repositoryId:
 *   get:
 *     summary: GET /repository/:repositoryId
 *     tags: [Permission]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/repository/:repositoryId", authMiddleware, permissionController.getRepositoryPolicies);

/**
 * @swagger
 * /api/permission/branch/:repositoryId:
 *   patch:
 *     summary: PATCH /branch/:repositoryId
 *     tags: [Permission]
 *     responses:
 *       200:
 *         description: Success
 */
router.patch("/branch/:repositoryId", authMiddleware, permissionController.updateBranchProtection);

module.exports = router;
