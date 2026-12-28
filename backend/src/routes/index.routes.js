const express = require("express");

const router = express.Router();

/* ======================================= */
/* ROUTE IMPORTS */
/* ======================================= */

const authRouter = require("./auth.routes");

const userRouter = require("./user.routes");

const repoRouter = require("./repo.routes");

const fileRouter = require("./file.routes");

const searchRouter = require("./search.routes");

const activityRouter = require("./activity.routes");

const notificationRouter = require("./notification.routes");

const branchRouter = require("./branch.routes");

const pullRequestRouter = require(
  "./pullRequest.routes"
);

const reviewRouter = require("./review.routes");

const webhookRouter = require("./webhook.routes");

const commitRouter = require("./commit.routes");

const checkoutRouter = require(
  "./checkout.routes"
);

const mergeRouter = require("./merge.routes");

const conflictRouter = require("./conflict.routes");
const metricsRouter = require("./metrics.routes");
const aiGeneratorsRouter = require("./aiGenerators.routes");

/* ======================================= */
/* ROOT ROUTE */
/* ======================================= */

router.get("/", (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Welcome to GitHub Clone API 🚀",
    version: "1.0.0",
  });
});

/* ======================================= */
/* HEALTH CHECK */
/* ======================================= */

router.get("/health", (req, res) => {
  return res.status(200).json({
    success: true,
    message: "API is healthy 🚀",
  });
});

/* ======================================= */
/* AUTH ROUTES */
/* ======================================= */

router.use("/api/auth", authRouter);

/* ======================================= */
/* USER ROUTES */
/* ======================================= */

router.use("/api/users", userRouter);

/* ======================================= */
/* REPOSITORY ROUTES */
/* ======================================= */

router.use("/api/repos", repoRouter);


router.use("/api/files",fileRouter);

/* ======================================= */
/* SEARCH ROUTES */
/* ======================================= */

router.use("/api/search", searchRouter);

/* ======================================= */
/* ACTIVITY ROUTES */
/* ======================================= */

router.use("/api/activity", activityRouter);

/* ======================================= */
/* METRICS ROUTES */
/* ======================================= */

router.use("/api/metrics", metricsRouter);
/* ======================================= */
/* NOTIFICATION ROUTES */
/* ======================================= */

router.use(
  "/api/notifications",
  notificationRouter
);

/* ======================================= */
/* AI REPOSITORY ROUTES */
/* ======================================= */

const aiRepositoryRouter = require("./aiRepository.routes");
router.use("/api/ai", aiRepositoryRouter);

const aiCodeGenerationRouter = require("./aiCodeGeneration.routes");
router.use("/api/ai", aiCodeGenerationRouter);

const aiConversationRouter = require("./aiConversation.routes");
router.use("/api/ai", aiConversationRouter);

const bugDetectionRouter = require("./bugDetection.routes");
router.use("/api/ai/bugs", bugDetectionRouter);

const securityScannerRouter = require("./securityScanner.routes");
router.use("/api/ai/security", securityScannerRouter);

const architectureReviewRouter = require("./architectureReview.routes");
router.use("/api/ai/architecture", architectureReviewRouter);

const sprintPlannerRouter = require("./sprintPlanner.routes");
router.use("/api/ai/planning", sprintPlannerRouter);

const engineeringInsightsRouter = require("./engineeringInsights.routes");
router.use("/api/ai/insights", engineeringInsightsRouter);

const knowledgeGraphRouter = require("./knowledgeGraph.routes");
router.use("/api/ai/knowledge", knowledgeGraphRouter);

const deploymentRouter = require("./deployment.routes");
router.use("/api/cloud", deploymentRouter);

const environmentRouter = require("./environment.routes");
router.use("/api/cloud", environmentRouter);

const containerRouter = require("./container.routes");
router.use("/api/platform", containerRouter);

const kubernetesRouter = require("./kubernetes.routes");
router.use("/api/platform", kubernetesRouter);

const observabilityRouter = require("./observability.routes");
router.use("/api/platform", observabilityRouter);

const incidentRouter = require("./incident.routes");
router.use("/api/platform", incidentRouter);

const releaseManagementRouter = require("./releaseManagement.routes");
router.use("/api/platform", releaseManagementRouter);

const costIntelligenceRouter = require("./costIntelligence.routes");
router.use("/api/platform", costIntelligenceRouter);

const complianceRouter = require("./compliance.routes");
router.use("/api/platform", complianceRouter);

const commandCenterRouter = require("./commandCenter.routes");
router.use("/api/platform", commandCenterRouter);

router.use("/api/ai-generators", aiGeneratorsRouter);

/* ======================================= */
/* BRANCH ROUTES */
/* ======================================= */

router.use(
  "/api/branches",
  branchRouter
);

/* ======================================= */
/* PULL REQUEST ROUTES */
/* ======================================= */

router.use(
  "/api/pull-requests",
  pullRequestRouter
);


/* ======================================= */
/* AI REVIEW ROUTES */
/* ======================================= */

router.use(
  "/api/reviews",
  reviewRouter
);

/* ======================================= */
/* CI/CD WORKFLOW ROUTES */
/* ======================================= */
const workflowRouter = require("./workflow.routes");

router.use("/api/workflows", workflowRouter);

/* ======================================= */
/* ANALYTICS & MONITORING ROUTES */
/* ======================================= */
const analyticsRouter = require("./analytics.routes");

router.use("/api/analytics", analyticsRouter);

/* ======================================= */
/* ORGANIZATION & TEAM ROUTES */
/* ======================================= */
const organizationRouter = require("./organization.routes");
const teamRouter = require("./team.routes");
const permissionRouter = require("./permission.routes");
const projectRouter = require("./project.routes");
const auditRouter = require("./audit.routes");
const issueRouter = require("./issue.routes");
const labelRouter = require("./label.routes");
const milestoneRouter = require("./milestone.routes");
const userFilterRouter = require("./userFilter.routes");

router.use("/api/organizations", organizationRouter);
router.use("/api/teams", teamRouter);
router.use("/api/permissions", permissionRouter);
router.use("/api/projects", projectRouter);
router.use("/api/audit", auditRouter);
router.use("/api/issues", issueRouter);
router.use("/api/labels", labelRouter);
router.use("/api/milestones", milestoneRouter);
router.use("/api/filters", userFilterRouter);

/* ======================================= */
/* WEBHOOK ROUTES */
/* ======================================= */

router.use(
  "/api/webhooks",
  webhookRouter
);

/* ======================================= */
/* COMMIT ROUTES */
/* ======================================= */

router.use(
  "/api/commits",
  commitRouter
);

/* ======================================= */
/* CHECKOUT ROUTES */
/* ======================================= */

router.use(
  "/api/checkout",
  checkoutRouter
);

/* ======================================= */
/* MERGE ROUTES */
/* ======================================= */

router.use(
  "/api/merge",
  mergeRouter
);

/* ======================================= */
/* CONFLICT ROUTES */
/* ======================================= */

router.use(
  "/api/conflicts",
  conflictRouter
);

/* ======================================= */
/* 404 HANDLER */
/* ======================================= */

router.use((req, res) => {
  return res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

module.exports = router;