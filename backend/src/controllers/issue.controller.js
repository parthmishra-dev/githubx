const issueService = require("../services/issue.service");

class IssueController {
  async createIssue(req, res) {
    try {
      const issue = await issueService.createIssue(req.body, req.user.id);
      return res.status(201).json({ success: true, issue });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async getAllIssues(req, res) {
    try {
      const issues = await issueService.getAllIssues(req.user.id);
      return res.status(200).json({ success: true, issues });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async getIssueById(req, res) {
    try {
      const issue = await issueService.getIssueById(req.params.issueId);
      return res.status(200).json({ success: true, issue });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async getRepositoryIssues(req, res) {
    try {
      const issues = await issueService.getRepositoryIssues(req.params.repositoryId);
      return res.status(200).json({ success: true, issues });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async assignIssue(req, res) {
    try {
      const issue = await issueService.assignIssue(req.params.issueId, req.params.userId);
      return res.status(200).json({ success: true, message: "Issue assigned", issue });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async changeStatus(req, res) {
    try {
      const issue = await issueService.changeStatus(req.params.issueId, req.body.status);
      return res.status(200).json({ success: true, message: "Status updated", issue });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async closeIssue(req, res) {
    try {
      const issue = await issueService.closeIssue(req.params.issueId);
      return res.status(200).json({ success: true, message: "Issue closed", issue });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async reopenIssue(req, res) {
    try {
      const issue = await issueService.reopenIssue(req.params.issueId);
      return res.status(200).json({ success: true, message: "Issue reopened", issue });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async linkPullRequest(req, res) {
    try {
      const issue = await issueService.linkPullRequest(req.params.issueId, req.params.pullRequestId);
      return res.status(200).json({ success: true, message: "PR linked", issue });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async linkCommit(req, res) {
    try {
      const issue = await issueService.linkCommit(req.params.issueId, req.params.commitId);
      return res.status(200).json({ success: true, message: "Commit linked", issue });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }
  async toggleLabel(req, res) {
    try {
      const issue = await issueService.toggleLabel(req.params.issueId, req.body.label, req.user.id);
      return res.status(200).json({ success: true, message: "Label toggled", issue });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }
  async updateIssue(req, res) {
    try {
      const issue = await issueService.updateIssue(req.params.issueId, req.body);
      return res.status(200).json({ success: true, message: "Issue updated", issue });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async deleteIssue(req, res) {
    try {
      await issueService.deleteIssue(req.params.issueId);
      return res.status(200).json({ success: true, message: "Issue deleted" });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }
}

module.exports = new IssueController();
