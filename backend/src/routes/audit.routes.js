/**
 * @swagger
 * tags:
 *   name: Audit
 *   description: Audit management API
 */
const express = require("express");
const auditController = require("../controllers/audit.controller");
const authMiddleware = require("../middleware/auth.middleware");

const router = express.Router();

// Root scope resources

/**
 * @swagger
 * /api/audit/security:
 *   get:
 *     summary: GET /security
 *     tags: [Audit]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/security", authMiddleware, auditController.getSecurityEvents);

/**
 * @swagger
 * /api/audit/compliance:
 *   get:
 *     summary: GET /compliance
 *     tags: [Audit]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/compliance", authMiddleware, auditController.getComplianceReport);

// Targeted resources

/**
 * @swagger
 * /api/audit/repository/:repositoryId:
 *   get:
 *     summary: GET /repository/:repositoryId
 *     tags: [Audit]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/repository/:repositoryId", authMiddleware, auditController.getRepositoryAuditLogs);

/**
 * @swagger
 * /api/audit/user/:userId:
 *   get:
 *     summary: GET /user/:userId
 *     tags: [Audit]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/user/:userId", authMiddleware, auditController.getUserAuditLogs);

/**
 * @swagger
 * /api/audit/organization/:organizationId:
 *   get:
 *     summary: GET /organization/:organizationId
 *     tags: [Audit]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/organization/:organizationId", authMiddleware, auditController.getOrganizationAuditLogs);

/**
 * @swagger
 * /api/audit/team/:teamId:
 *   get:
 *     summary: GET /team/:teamId
 *     tags: [Audit]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/team/:teamId", authMiddleware, auditController.getTeamAuditLogs);

/**
 * @swagger
 * /api/audit/project/:projectId:
 *   get:
 *     summary: GET /project/:projectId
 *     tags: [Audit]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/project/:projectId", authMiddleware, auditController.getProjectAuditLogs);

/**
 * @swagger
 * /api/audit/issue/:issueId:
 *   get:
 *     summary: GET /issue/:issueId
 *     tags: [Audit]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/issue/:issueId", authMiddleware, auditController.getIssueAuditLogs);

module.exports = router;
