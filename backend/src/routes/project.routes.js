/**
 * @swagger
 * tags:
 *   name: Project
 *   description: Project management API
 */
const express = require("express");
const projectController = require("../controllers/project.controller");
const authMiddleware = require("../middleware/auth.middleware");

// Security wrapping in a real app would intercept these via project role middleware 
// or organization role middleware to ensure only participants can manipulate the project.
const router = express.Router();
const validationMiddleware = require("../middleware/validation.middleware");
const { createProjectValidator, createTaskValidator, moveTaskValidator } = require("../validators/project.validator");

router.get("/test", (req, res) => { return res.json({ msg: "hello from test project route" }) });

/**
 * @swagger
 * /api/project/create:
 *   post:
 *     summary: POST /create
 *     tags: [Project]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/create", authMiddleware, validationMiddleware(createProjectValidator), projectController.createProject);

/**
 * @swagger
 * /api/projects/all:
 *   get:
 *     summary: GET /all
 *     tags: [Project]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/list/all", authMiddleware, projectController.getAllProjects);

router.get("/repository/:repositoryId", authMiddleware, projectController.getRepositoryProjects);

router.get("/organization/:organizationId", authMiddleware, projectController.getOrganizationProjects);

router.put("/update/:projectId", authMiddleware, projectController.updateProject);

router.delete("/delete/:projectId", authMiddleware, projectController.deleteProject);

/**
 * @swagger
 * /api/project/:projectId:
 *   get:
 *     summary: GET /:projectId
 *     tags: [Project]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/:projectId", authMiddleware, projectController.getProjectById);


/**
 * @swagger
 * /api/project/task/:projectId:
 *   post:
 *     summary: POST /task/:projectId
 *     tags: [Project]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/task/:projectId", authMiddleware, validationMiddleware(createTaskValidator), projectController.createTask);

/**
 * @swagger
 * /api/project/task/move/:taskId:
 *   patch:
 *     summary: PATCH /task/move/:taskId
 *     tags: [Project]
 *     responses:
 *       200:
 *         description: Success
 */
router.patch("/task/move/:taskId", authMiddleware, validationMiddleware(moveTaskValidator), projectController.moveTask);

/**
 * @swagger
 * /api/project/task/assign/:taskId/:userId:
 *   patch:
 *     summary: PATCH /task/assign/:taskId/:userId
 *     tags: [Project]
 *     responses:
 *       200:
 *         description: Success
 */
router.patch("/task/assign/:taskId/:userId", authMiddleware, projectController.assignTask);


/**
 * @swagger
 * /api/project/sprint/:projectId:
 *   post:
 *     summary: POST /sprint/:projectId
 *     tags: [Project]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/sprint/:projectId", authMiddleware, projectController.createSprint);

/**
 * @swagger
 * /api/project/sprint/start/:sprintId:
 *   patch:
 *     summary: PATCH /sprint/start/:sprintId
 *     tags: [Project]
 *     responses:
 *       200:
 *         description: Success
 */
router.patch("/sprint/start/:sprintId", authMiddleware, projectController.startSprint);

/**
 * @swagger
 * /api/project/sprint/complete/:sprintId:
 *   patch:
 *     summary: PATCH /sprint/complete/:sprintId
 *     tags: [Project]
 *     responses:
 *       200:
 *         description: Success
 */
router.patch("/sprint/complete/:sprintId", authMiddleware, projectController.completeSprint);


/**
 * @swagger
 * /api/project/milestone/:projectId:
 *   post:
 *     summary: POST /milestone/:projectId
 *     tags: [Project]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/milestone/:projectId", authMiddleware, projectController.createMilestone);

/**
 * @swagger
 * /api/project/comment/:taskId:
 *   post:
 *     summary: POST /comment/:taskId
 *     tags: [Project]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/comment/:taskId", authMiddleware, projectController.addComment);


/**
 * @swagger
 * /api/project/analytics/:projectId:
 *   get:
 *     summary: GET /analytics/:projectId
 *     tags: [Project]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/analytics/:projectId", authMiddleware, projectController.getProjectAnalytics);

/**
 * @swagger
 * /api/projects/{projectId}/board:
 *   get:
 *     summary: GET board for a project
 *     tags: [Project]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/:projectId/board", authMiddleware, projectController.getProjectBoard);

/**
 * @swagger
 * /api/projects/{projectId}/columns:
 *   post:
 *     summary: POST create column
 *     tags: [Project]
 *     responses:
 *       201:
 *         description: Success
 */
router.post("/:projectId/columns", authMiddleware, projectController.createColumn);

/**
 * @swagger
 * /api/projects/{projectId}/columns/{columnId}/cards:
 *   post:
 *     summary: POST create card
 *     tags: [Project]
 *     responses:
 *       201:
 *         description: Success
 */
router.post("/:projectId/columns/:columnId/cards", authMiddleware, projectController.createCard);

/**
 * @swagger
 * /api/projects/cards/{cardId}/move:
 *   patch:
 *     summary: PATCH move card
 *     tags: [Project]
 *     responses:
 *       200:
 *         description: Success
 */
router.patch("/cards/:cardId/move", authMiddleware, projectController.moveCard);

router.post("/cards/:cardId/comments", authMiddleware, projectController.addCardComment);

router.put("/columns/:columnId", authMiddleware, projectController.updateColumn);

router.delete("/columns/:columnId", authMiddleware, projectController.deleteColumn);

router.put("/cards/:cardId", authMiddleware, projectController.updateCard);

router.delete("/cards/:cardId", authMiddleware, projectController.deleteCard);

module.exports = router;
