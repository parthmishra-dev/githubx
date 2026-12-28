/**
 * @swagger
 * tags:
 *   name: Organization
 *   description: Organization management API
 */
const express = require("express");
const organizationController = require("../controllers/organization.controller");
const authMiddleware = require("../middleware/auth.middleware");
const orgRole = require("../middleware/organizationRole.middleware");

const router = express.Router();


/**
 * @swagger
 * /api/organization/create:
 *   post:
 *     summary: POST /create
 *     tags: [Organization]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/create", authMiddleware, organizationController.createOrganization);

/**
 * @swagger
 * /api/organization/list/all:
 *   get:
 *     summary: GET /list/all
 *     tags: [Organization]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/list/all", authMiddleware, organizationController.getAllOrganizations);

router.get("/invitations/pending", authMiddleware, organizationController.getPendingInvitations);

router.put("/update/:organizationId", authMiddleware, orgRole.isOrganizationAdmin, organizationController.updateOrganization);

router.delete("/delete/:organizationId", authMiddleware, orgRole.isOrganizationOwner, organizationController.deleteOrganization);

/**
 * @swagger
 * /api/organization/:organizationId:
 *   get:
 *     summary: GET /:organizationId
 *     tags: [Organization]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/:organizationId", authMiddleware, orgRole.canViewOrganization, organizationController.getOrganizationById);


/**
 * @swagger
 * /api/organization/invite/:organizationId:
 *   post:
 *     summary: POST /invite/:organizationId
 *     tags: [Organization]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/invite/:organizationId", authMiddleware, orgRole.isOrganizationAdmin, organizationController.inviteMember);

/**
 * @swagger
 * /api/organization/invitation/accept/:invitationId:
 *   post:
 *     summary: POST /invitation/accept/:invitationId
 *     tags: [Organization]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/invitation/accept/:invitationId", authMiddleware, organizationController.acceptInvitation);

/**
 * @swagger
 * /api/organization/invitation/reject/:invitationId:
 *   post:
 *     summary: POST /invitation/reject/:invitationId
 *     tags: [Organization]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/invitation/reject/:invitationId", authMiddleware, organizationController.rejectInvitation);


/**
 * @swagger
 * /api/organization/member/:organizationId/:userId:
 *   delete:
 *     summary: DELETE /member/:organizationId/:userId
 *     tags: [Organization]
 *     responses:
 *       200:
 *         description: Success
 */
router.delete("/member/:organizationId/:userId", authMiddleware, orgRole.isOrganizationOwner, organizationController.removeMember);

/**
 * @swagger
 * /api/organization/member/role/:organizationId/:userId:
 *   patch:
 *     summary: PATCH /member/role/:organizationId/:userId
 *     tags: [Organization]
 *     responses:
 *       200:
 *         description: Success
 */
router.patch("/member/role/:organizationId/:userId", authMiddleware, orgRole.isOrganizationOwner, organizationController.updateMemberRole);


/**
 * @swagger
 * /api/organization/repository/:organizationId/:repositoryId:
 *   post:
 *     summary: POST /repository/:organizationId/:repositoryId
 *     tags: [Organization]
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/repository/:organizationId/:repositoryId", authMiddleware, orgRole.isOrganizationAdmin, organizationController.assignRepository);

/**
 * @swagger
 * /api/organization/repositories/:organizationId:
 *   get:
 *     summary: GET /repositories/:organizationId
 *     tags: [Organization]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/repositories/:organizationId", authMiddleware, orgRole.canViewOrganization, organizationController.getOrganizationRepositories);

router.get("/:organizationId/repositories", authMiddleware, orgRole.canViewOrganization, organizationController.getOrganizationRepositories);

router.get("/:organizationId/members", authMiddleware, orgRole.canViewOrganization, organizationController.getOrganizationMembers);

router.post("/:organizationId/members", authMiddleware, orgRole.isOrganizationAdmin, organizationController.inviteMember);

router.delete("/:organizationId/members/:userId", authMiddleware, orgRole.isOrganizationOwner, organizationController.removeMember);

router.get("/:organizationId/activity", authMiddleware, orgRole.canViewOrganization, organizationController.getOrganizationActivity);

/**
 * @swagger
 * /api/organization/teams/:organizationId:
 *   get:
 *     summary: GET /teams/:organizationId
 *     tags: [Organization]
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/teams/:organizationId", authMiddleware, orgRole.canViewOrganization, organizationController.getOrganizationTeams);

module.exports = router;
