/**
 * @swagger
 * tags:
 *   name: Team
 *   description: Team management API
 */
const express = require("express");
const teamController = require("../controllers/team.controller");
const authMiddleware = require("../middleware/auth.middleware");
const teamRole = require("../middleware/teamRole.middleware");
const orgRole = require("../middleware/organizationRole.middleware");

const router = express.Router();

// Only Organization Admins/Owners can create root teams inside an Organization
// Because the organization ID is passed in the body, we validate at the controller/service level
// For a stricter system, orgRole check would be added here

/**
 * @swagger
 * /api/team/create:
 *   post:
 *     summary: POST /create
 *     tags: [Team]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/create", authMiddleware, teamController.createTeam);

/**
 * @swagger
 * /api/team/list/all:
 *   get:
 *     summary: GET /list/all
 *     tags: [Team]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/list/all", authMiddleware, teamController.getAllTeams);


/**
 * @swagger
 * /api/team/:teamId:
 *   get:
 *     summary: GET /:teamId
 *     tags: [Team]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/:teamId", authMiddleware, teamRole.canViewTeam, teamController.getTeamById);

router.put("/update/:teamId", authMiddleware, teamRole.isTeamLead, teamController.updateTeam);

router.delete("/delete/:teamId", authMiddleware, teamRole.isTeamLead, teamController.deleteTeam);


/**
 * @swagger
 * /api/team/member/:teamId:
 *   post:
 *     summary: POST /member/:teamId
 *     tags: [Team]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/member/:teamId", authMiddleware, teamRole.isTeamLead, teamController.addMember);

router.post("/:teamId/members", authMiddleware, teamRole.isTeamLead, teamController.addMember);

/**
 * @swagger
 * /api/team/member/:teamId/:userId:
 *   delete:
 *     summary: DELETE /member/:teamId/:userId
 *     tags: [Team]
 *     responses:
 *       200:
 *         description: Success
 */
router.delete("/member/:teamId/:userId", authMiddleware, teamRole.isTeamLead, teamController.removeMember);

router.delete("/:teamId/members/:userId", authMiddleware, teamRole.isTeamLead, teamController.removeMember);

/**
 * @swagger
 * /api/team/member/role/:teamId/:userId:
 *   patch:
 *     summary: PATCH /member/role/:teamId/:userId
 *     tags: [Team]
 *     responses:
 *       200:
 *         description: Success
 */
router.patch("/member/role/:teamId/:userId", authMiddleware, teamRole.isTeamLead, teamController.updateMemberRole);


/**
 * @swagger
 * /api/team/repository/:teamId/:repositoryId:
 *   post:
 *     summary: POST /repository/:teamId/:repositoryId
 *     tags: [Team]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/repository/:teamId/:repositoryId", authMiddleware, teamRole.isTeamLead, teamController.assignRepository);

router.post("/:teamId/repositories/:repositoryId", authMiddleware, teamRole.isTeamLead, teamController.assignRepository);

/**
 * @swagger
 * /api/team/repository/:teamId/:repositoryId:
 *   delete:
 *     summary: DELETE /repository/:teamId/:repositoryId
 *     tags: [Team]
 *     responses:
 *       200:
 *         description: Success
 */
router.delete("/repository/:teamId/:repositoryId", authMiddleware, teamRole.isTeamLead, teamController.removeRepository);


/**
 * @swagger
 * /api/team/subteam/:teamId:
 *   post:
 *     summary: POST /subteam/:teamId
 *     tags: [Team]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/subteam/:teamId", authMiddleware, teamRole.isTeamLead, teamController.createSubTeam);


/**
 * @swagger
 * /api/team/repositories/:teamId:
 *   get:
 *     summary: GET /repositories/:teamId
 *     tags: [Team]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/repositories/:teamId", authMiddleware, teamRole.canViewTeam, teamController.getTeamRepositories);

router.get("/:teamId/repositories", authMiddleware, teamRole.canViewTeam, teamController.getTeamRepositories);

/**
 * @swagger
 * /api/team/members/:teamId:
 *   get:
 *     summary: GET /members/:teamId
 *     tags: [Team]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/members/:teamId", authMiddleware, teamRole.canViewTeam, teamController.getTeamMembers);

router.get("/:teamId/members", authMiddleware, teamRole.canViewTeam, teamController.getTeamMembers);

module.exports = router;
