/**
 * @swagger
 * tags:
 *   name: Compliance
 *   description: Compliance management API
 */
const express = require("express");
const complianceController = require("../controllers/compliance.controller");
const authMiddleware = require("../middleware/auth.middleware");

const router = express.Router();

router.use(authMiddleware);


/**
 * @swagger
 * /api/compliance/compliance/overview:
 *   get:
 *     summary: GET /compliance/overview
 *     tags: [Compliance]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/compliance/overview", complianceController.getComplianceOverview);

/**
 * @swagger
 * /api/compliance/compliance/frameworks:
 *   get:
 *     summary: GET /compliance/frameworks
 *     tags: [Compliance]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/compliance/frameworks", complianceController.getFrameworkStatus);

/**
 * @swagger
 * /api/compliance/compliance/risks:
 *   get:
 *     summary: GET /compliance/risks
 *     tags: [Compliance]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/compliance/risks", complianceController.getRiskRegister);

/**
 * @swagger
 * /api/compliance/compliance/audits:
 *   get:
 *     summary: GET /compliance/audits
 *     tags: [Compliance]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/compliance/audits", complianceController.getAuditStatus);

/**
 * @swagger
 * /api/compliance/compliance/evidence:
 *   get:
 *     summary: GET /compliance/evidence
 *     tags: [Compliance]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/compliance/evidence", complianceController.getEvidenceReports);

/**
 * @swagger
 * /api/compliance/compliance/governance:
 *   get:
 *     summary: GET /compliance/governance
 *     tags: [Compliance]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/compliance/governance", complianceController.getGovernanceMetrics);

/**
 * @swagger
 * /api/compliance/compliance/trust-center:
 *   get:
 *     summary: GET /compliance/trust-center
 *     tags: [Compliance]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/compliance/trust-center", complianceController.getTrustCenter);

/**
 * @swagger
 * /api/compliance/compliance/health:
 *   get:
 *     summary: GET /compliance/health
 *     tags: [Compliance]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/compliance/health", complianceController.getComplianceHealth);

module.exports = router;
