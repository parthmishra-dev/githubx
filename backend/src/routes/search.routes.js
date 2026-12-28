/**
 * @swagger
 * tags:
 *   name: Search
 *   description: Search management API
 */
const express = require("express");
const searchController = require("../controllers/search.controller");
const authMiddleware = require("../middleware/auth.middleware");

const router = express.Router();

// Note: Using authMiddleware optionally or globally depending on platform settings
router.use(authMiddleware);


/**
 * @swagger
 * /api/search/global:
 *   get:
 *     summary: GET /global
 *     tags: [Search]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/global", searchController.globalSearch);

/**
 * @swagger
 * /api/search/repositories:
 *   get:
 *     summary: GET /repositories
 *     tags: [Search]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/repositories", searchController.repositorySearch);

/**
 * @swagger
 * /api/search/code:
 *   get:
 *     summary: GET /code
 *     tags: [Search]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/code", searchController.codeSearch);

/**
 * @swagger
 * /api/search/files:
 *   get:
 *     summary: GET /files
 *     tags: [Search]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/files", searchController.fileSearch);

/**
 * @swagger
 * /api/search/commits:
 *   get:
 *     summary: GET /commits
 *     tags: [Search]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/commits", searchController.commitSearch);

/**
 * @swagger
 * /api/search/branches:
 *   get:
 *     summary: GET /branches
 *     tags: [Search]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/branches", searchController.branchSearch);

/**
 * @swagger
 * /api/search/pullrequests:
 *   get:
 *     summary: GET /pullrequests
 *     tags: [Search]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/pullrequests", searchController.pullRequestSearch);

/**
 * @swagger
 * /api/search/issues:
 *   get:
 *     summary: GET /issues
 *     tags: [Search]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/issues", searchController.issueSearch);

/**
 * @swagger
 * /api/search/projects:
 *   get:
 *     summary: GET /projects
 *     tags: [Search]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/projects", searchController.projectSearch);

/**
 * @swagger
 * /api/search/teams:
 *   get:
 *     summary: GET /teams
 *     tags: [Search]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/teams", searchController.teamSearch);

/**
 * @swagger
 * /api/search/organizations:
 *   get:
 *     summary: GET /organizations
 *     tags: [Search]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/organizations", searchController.organizationSearch);

/**
 * @swagger
 * /api/search/users:
 *   get:
 *     summary: GET /users
 *     tags: [Search]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/users", searchController.userSearch);
// Stubs for future workflow and deployment search
// 
/**
 * @swagger
 * /api/search/workflows:
 *   get:
 *     summary: GET /workflows
 *     tags: [Search]
 *     responses:
 *       200:
 *         description: Success
 */
// router.get("/workflows", searchController.workflowSearch);
// 
/**
 * @swagger
 * /api/search/deployments:
 *   get:
 *     summary: GET /deployments
 *     tags: [Search]
 *     responses:
 *       200:
 *         description: Success
 */
// router.get("/deployments", searchController.deploymentSearch);


/**
 * @swagger
 * /api/search/suggestions:
 *   get:
 *     summary: GET /suggestions
 *     tags: [Search]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/suggestions", searchController.searchSuggestions);

/**
 * @swagger
 * /api/search/analytics:
 *   get:
 *     summary: GET /analytics
 *     tags: [Search]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/analytics", searchController.searchAnalytics);

module.exports = router;
