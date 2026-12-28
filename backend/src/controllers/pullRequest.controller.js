const pullRequestService = require("../services/pullRequest.service");

class PullRequestController {
  async createPullRequest(req, res) {
    try {
      const { repositoryId, title, description, sourceBranch, targetBranch } = req.body;
      const author = req.user.id;

      if (!repositoryId || !title || !sourceBranch || !targetBranch) {
        return res.status(400).json({
          success: false,
          message: "repositoryId, title, sourceBranch, and targetBranch are required",
          errors: [],
          timestamp: new Date().toISOString()
        });
      }

      if (sourceBranch === targetBranch) {
        return res.status(400).json({
          success: false,
          message: "Source and target branches cannot be the same",
          errors: [],
          timestamp: new Date().toISOString()
        });
      }

      const pullRequest = await pullRequestService.createPullRequest({
        repository: repositoryId,
        title,
        description,
        sourceBranch,
        targetBranch,
        author,
      });

      return res.status(201).json({
        success: true,
        message: "Pull Request created successfully",
        data: { pullRequest },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      const status = error.message.includes("not found") || error.message.includes("does not exist") ? 404 : 500;
      return res.status(status).json({
        success: false,
        message: error.message || "Failed to create pull request",
        errors: [],
        timestamp: new Date().toISOString()
      });
    }
  }

  async getRepositoryPRs(req, res) {
    try {
      const { repositoryId } = req.params;
      const prs = await pullRequestService.getRepositoryPRs(repositoryId);

      return res.status(200).json({
        success: true,
        pullRequests: prs
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Failed to fetch pull requests",
        error: error.message
      });
    }
  }

  async getPullRequestById(req, res) {
    try {
      const { prId } = req.params;
      const pullRequest = await pullRequestService.getPullRequestById(prId);

      return res.status(200).json({
        success: true,
        pullRequest
      });
    } catch (error) {
      return res.status(404).json({
        success: false,
        message: "Pull request not found",
        error: error.message
      });
    }
  }

  async submitReview(req, res) {
    try {
      const { prId } = req.params;
      const { decision, comment } = req.body;
      const userId = req.user.id;

      if (!decision) {
        return res.status(400).json({
          success: false,
          message: "decision is required",
        });
      }

      const review = await pullRequestService.submitReview(prId, userId, decision, comment);

      return res.status(200).json({
        success: true,
        message: "Review submitted successfully",
        review
      });
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: "Failed to submit review",
        error: error.message
      });
    }
  }

  async addComment(req, res) {
    try {
      const { prId } = req.params;
      const { comment } = req.body;
      const userId = req.user.id;

      if (!comment) {
        return res.status(400).json({
          success: false,
          message: "comment is required",
        });
      }

      console.log(`Adding comment to PR ${prId} by user ${userId} with content: ${comment}`);

      const pullRequest = await pullRequestService.addComment(prId, userId, comment);

      return res.status(201).json({
        success: true,
        message: "Comment added",
        pullRequest
      });
    } catch (error) {
      console.error("DEBUG addComment error:", error);
      return res.status(400).json({
        success: false,
        message: "Failed to add comment",
        error: error.message
      });
    }
  }

  async mergePullRequest(req, res) {
    try {
      const { prId } = req.params;
      const userId = req.user.id;

      const pullRequest = await pullRequestService.mergePullRequest(prId, userId);

      return res.status(200).json({
        success: true,
        message: "Pull request merged successfully",
        pullRequest
      });
    } catch (error) {
      if (error.message === "Merge conflicts detected") {
        return res.status(409).json({
          success: false,
          message: error.message
        });
      }

      return res.status(400).json({
        success: false,
        message: "Failed to merge pull request",
        error: error.message
      });
    }
  }

  async closePullRequest(req, res) {
    try {
      const { prId } = req.params;
      const userId = req.user.id;

      const pullRequest = await pullRequestService.closePullRequest(prId, userId);

      return res.status(200).json({
        success: true,
        message: "Pull request closed",
        pullRequest
      });
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: "Failed to close pull request",
        error: error.message
      });
    }
  }

  async reopenPullRequest(req, res) {
    try {
      const { prId } = req.params;
      const userId = req.user.id;

      const pullRequest = await pullRequestService.reopenPullRequest(prId, userId);

      return res.status(200).json({
        success: true,
        message: "Pull request reopened",
        pullRequest
      });
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: "Failed to reopen pull request",
        error: error.message
      });
    }
  }
  async getPullRequestDiff(req, res) {
    try {
      const { prId } = req.params;
      const pullRequestService = require("../services/pullRequest.service");
      const diffService = require("../git-engine/diff.service");

      const pr = await pullRequestService.getPullRequestById(prId);
      if (!pr) {
        return res.status(404).json({ success: false, message: "Pull Request not found" });
      }

      const diffs = await diffService.getBranchDiff(pr.repository, pr.sourceBranch, pr.targetBranch);

      return res.status(200).json({
        success: true,
        diffs
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Failed to generate pull request diff",
        error: error.message
      });
    }
  }
}

module.exports = new PullRequestController();