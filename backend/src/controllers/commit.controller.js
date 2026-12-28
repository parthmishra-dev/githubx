const commitService = require("../git-engine/commit.service");
const workflowService = require("../services/workflow.service");
const rbacService = require("../services/rbac.service");

class CommitController {
  async createCommit(
    req,
    res
  ) {
    try {
      await rbacService.validateRepositoryAccess(req.body.repositoryId, req.user.id, "write");

      const commit =
        await commitService.createCommit(
          {
            repositoryId:
              req.body
                .repositoryId,

            branch:
              req.body.branch,

            author:
              req.user.id,

            message:
              req.body.message,

            files:
              req.body.files,

            parentCommit:
              req.body
                .parentCommit,
          }
        );

      // Trigger CI/CD Workflows
      workflowService.detectAndTriggerWorkflows(req.body.repositoryId, req.body.branch, "push", req.user.id).catch(err => console.error("Workflow trigger error:", err));

      return res.status(201).json({
        success: true,
        message: "Commit created successfully",
        commit,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message:
          error.message,
      });
    }
  }

  async getCommitHistory(
    req,
    res
  ) {
    try {
      const commits =
        await commitService.getCommitHistory(
          req.params
            .repositoryId
        );

      return res.status(200).json({
        success: true,
        commits,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message:
          error.message,
      });
    }
  }
}

module.exports =
  new CommitController();