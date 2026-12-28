/**
 * @swagger
 * tags:
 *   name: SecurityScanner
 *   description: SecurityScanner management API
 */
const express = require("express");
const securityScannerController = require("../controllers/securityScanner.controller");
const authMiddleware = require("../middleware/auth.middleware");

const router = express.Router();

router.use(authMiddleware);


/**
 * @swagger
 * /api/securityScanner/scan/:repositoryId:
 *   post:
 *     summary: POST /scan/:repositoryId
 *     tags: [SecurityScanner]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/scan/:repositoryId", securityScannerController.scanRepository);

/**
 * @swagger
 * /api/securityScanner/report/:repositoryId:
 *   get:
 *     summary: GET /report/:repositoryId
 *     tags: [SecurityScanner]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/report/:repositoryId", securityScannerController.getSecurityReport);

/**
 * @swagger
 * /api/securityScanner/compliance/:repositoryId:
 *   get:
 *     summary: GET /compliance/:repositoryId
 *     tags: [SecurityScanner]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/compliance/:repositoryId", securityScannerController.getComplianceReport);

/**
 * @swagger
 * /api/securityScanner/dependencies/:repositoryId:
 *   get:
 *     summary: GET /dependencies/:repositoryId
 *     tags: [SecurityScanner]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/dependencies/:repositoryId", securityScannerController.getDependencyReport);

/**
 * @swagger
 * /api/securityScanner/risk/:repositoryId:
 *   get:
 *     summary: GET /risk/:repositoryId
 *     tags: [SecurityScanner]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/risk/:repositoryId", securityScannerController.getRiskAssessment);

/**
 * @swagger
 * /api/securityScanner/fix/:vulnerabilityId:
 *   post:
 *     summary: POST /fix/:vulnerabilityId
 *     tags: [SecurityScanner]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/fix/:vulnerabilityId", securityScannerController.generateFix);

module.exports = router;
