/**
 * @swagger
 * tags:
 *   name: SprintPlanner
 *   description: SprintPlanner management API
 */
const express = require("express");
const sprintPlannerController = require("../controllers/sprintPlanner.controller");
const authMiddleware = require("../middleware/auth.middleware");

const router = express.Router();

router.use(authMiddleware);


/**
 * @swagger
 * /api/sprintPlanner/sprint/:projectId:
 *   post:
 *     summary: POST /sprint/:projectId
 *     tags: [SprintPlanner]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/sprint/:projectId", sprintPlannerController.generateSprintPlan);

/**
 * @swagger
 * /api/sprintPlanner/roadmap/:projectId:
 *   post:
 *     summary: POST /roadmap/:projectId
 *     tags: [SprintPlanner]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/roadmap/:projectId", sprintPlannerController.generateRoadmap);

/**
 * @swagger
 * /api/sprintPlanner/capacity/:projectId:
 *   get:
 *     summary: GET /capacity/:projectId
 *     tags: [SprintPlanner]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/capacity/:projectId", sprintPlannerController.analyzeCapacity);

/**
 * @swagger
 * /api/sprintPlanner/forecast/project/:projectId:
 *   get:
 *     summary: GET /forecast/project/:projectId
 *     tags: [SprintPlanner]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/forecast/project/:projectId", sprintPlannerController.forecastProject);

/**
 * @swagger
 * /api/sprintPlanner/forecast/sprint/:sprintId:
 *   get:
 *     summary: GET /forecast/sprint/:sprintId
 *     tags: [SprintPlanner]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/forecast/sprint/:sprintId", sprintPlannerController.forecastSprint);

/**
 * @swagger
 * /api/sprintPlanner/risk/:projectId:
 *   get:
 *     summary: GET /risk/:projectId
 *     tags: [SprintPlanner]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/risk/:projectId", sprintPlannerController.analyzeRisks);

/**
 * @swagger
 * /api/sprintPlanner/optimize/:sprintId:
 *   post:
 *     summary: POST /optimize/:sprintId
 *     tags: [SprintPlanner]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/optimize/:sprintId", sprintPlannerController.optimizeSprint);

/**
 * @swagger
 * /api/sprintPlanner/retrospective/:sprintId:
 *   post:
 *     summary: POST /retrospective/:sprintId
 *     tags: [SprintPlanner]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/retrospective/:sprintId", sprintPlannerController.generateRetrospective);

/**
 * @swagger
 * /api/sprintPlanner/health/:projectId:
 *   get:
 *     summary: GET /health/:projectId
 *     tags: [SprintPlanner]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/health/:projectId", sprintPlannerController.getPlanningHealth);

module.exports = router;
