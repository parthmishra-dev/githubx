const Issue = require("../models/issue.model");

class IssueAnalyticsService {
  async getContributorWorkload(repositoryId) {
    const workload = await Issue.aggregate([
      { $match: { repository: repositoryId, status: { $in: ["open", "in-progress", "review"] } } },
      { $unwind: "$assignees" },
      { $group: { _id: "$assignees", issueCount: { $sum: 1 } } }
    ]);
    return workload;
  }

  async calculateIssueVelocity(repositoryId) {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const closedIssues = await Issue.countDocuments({
      repository: repositoryId,
      status: "closed",
      updatedAt: { $gte: thirtyDaysAgo }
    });

    const openedIssues = await Issue.countDocuments({
      repository: repositoryId,
      createdAt: { $gte: thirtyDaysAgo }
    });

    return {
      closedIssuesLast30Days: closedIssues,
      openedIssuesLast30Days: openedIssues,
      velocityRatio: openedIssues > 0 ? (closedIssues / openedIssues).toFixed(2) : 1
    };
  }

  async generateIssueAnalytics(repositoryId) {
    const openIssues = await Issue.countDocuments({ repository: repositoryId, status: { $ne: "closed" } });
    const closedIssues = await Issue.countDocuments({ repository: repositoryId, status: "closed" });
    const criticalIssues = await Issue.countDocuments({ repository: repositoryId, priority: "critical", status: { $ne: "closed" } });
    
    const velocity = await this.calculateIssueVelocity(repositoryId);

    return {
      openIssues,
      closedIssues,
      criticalIssues,
      velocity
    };
  }
}

module.exports = new IssueAnalyticsService();
