const Issue = require("../models/issue.model");
const realtimeService = require("./realtime.service");

class IssueWorkflowService {
  async autoCloseIssue(issueId) {
    const issue = await Issue.findById(issueId);
    if (!issue) return;

    if (issue.status !== "closed") {
      issue.status = "closed";
      await issue.save();
      realtimeService.io?.to(`repository:${issue.repository}`).emit("issue:closed", { issueId: issue._id, auto: true });
    }
  }

  async detectLinkedPRs(pullRequest) {
    // Basic detection logic for 'Fixes #ID' in PR description or commits
    // This is a stub for advanced parsing logic
    const fixesRegex = /(?:fixes|closes|resolves)\s+#([a-f\d]{24})/gi;
    
    let match;
    const closedIssues = [];
    while ((match = fixesRegex.exec(pullRequest.description)) !== null) {
      const issueId = match[1];
      await this.autoCloseIssue(issueId);
      closedIssues.push(issueId);
    }
    return closedIssues;
  }
}

module.exports = new IssueWorkflowService();
