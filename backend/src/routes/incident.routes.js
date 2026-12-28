/**
 * @swagger
 * tags:
 *   name: Incident
 *   description: Incident management API
 */
const express = require("express");
const incidentController = require("../controllers/incident.controller");
const authMiddleware = require("../middleware/auth.middleware");

const router = express.Router();

router.use(authMiddleware);


/**
 * @swagger
 * /api/incident/incidents/create:
 *   post:
 *     summary: POST /incidents/create
 *     tags: [Incident]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/incidents/create", incidentController.createIncident);

/**
 * @swagger
 * /api/incident/incidents/reliability/report:
 *   get:
 *     summary: GET /incidents/reliability/report
 *     tags: [Incident]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/incidents/reliability/report", incidentController.getReliabilityReport);

/**
 * @swagger
 * /api/incident/incidents/status/services:
 *   get:
 *     summary: GET /incidents/status/services
 *     tags: [Incident]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/incidents/status/services", incidentController.getServiceStatus);

/**
 * @swagger
 * /api/incident/incidents/:incidentId:
 *   get:
 *     summary: GET /incidents/:incidentId
 *     tags: [Incident]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/incidents/:incidentId", incidentController.getIncident);

/**
 * @swagger
 * /api/incident/incidents/:incidentId:
 *   put:
 *     summary: PUT /incidents/:incidentId
 *     tags: [Incident]
 *     responses:
 *       200:
 *         description: Success
 */
router.put("/incidents/:incidentId", incidentController.updateIncident);

/**
 * @swagger
 * /api/incident/incidents/resolve/:incidentId:
 *   post:
 *     summary: POST /incidents/resolve/:incidentId
 *     tags: [Incident]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/incidents/resolve/:incidentId", incidentController.resolveIncident);

/**
 * @swagger
 * /api/incident/incidents/postmortem/:incidentId:
 *   post:
 *     summary: POST /incidents/postmortem/:incidentId
 *     tags: [Incident]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/incidents/postmortem/:incidentId", incidentController.generatePostmortem);

module.exports = router;
