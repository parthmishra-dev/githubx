const Analytics = require("../models/analytics.model");
const Commit = require("../models/commit.model");
const PullRequest = require("../models/pullRequest.model");
const Workflow = require("../models/workflow.model");
const realtimeService = require("./realtime.service");

class AnalyticsService {
  async _getOrCreateAnalytics(repositoryId) {
    let analytics = await Analytics.findOne({ repository: repositoryId });
    if (!analytics) {
      analytics = await Analytics.create({ repository: repositoryId });
    }
    return analytics;
  }

  async generateRepositoryAnalytics(repositoryId) {
    const analytics = await this._getOrCreateAnalytics(repositoryId);
    
    await this.generateContributorAnalytics(repositoryId, analytics);
    await this.generatePRAnalytics(repositoryId, analytics);
    await this.generateWorkflowAnalytics(repositoryId, analytics);
    
    // Total aggregate counts
    analytics.commits = await Commit.countDocuments({ repository: repositoryId });
    analytics.pullRequests = analytics.prMetrics.totalPRs;
    analytics.workflows = analytics.workflowMetrics.totalRuns;

    // Finally health score
    this.calculateHealthScore(analytics);

    await analytics.save();

    // Emit live update
    realtimeService.io?.to(repositoryId.toString()).emit("analytics:updated", analytics);

    return analytics;
  }

  async generateContributorAnalytics(repositoryId, analytics) {
    // We'll calculate total commits per user
    const commits = await Commit.find({ repository: repositoryId });
    const contributorMap = {};

    commits.forEach(commit => {
      const authorId = commit.author.toString();
      if (!contributorMap[authorId]) {
        contributorMap[authorId] = { user: authorId, commits: 0, pullRequests: 0, reviews: 0, merges: 0 };
      }
      contributorMap[authorId].commits += 1;
    });

    const prs = await PullRequest.find({ repository: repositoryId });
    prs.forEach(pr => {
      const authorId = pr.author.toString();
      if (!contributorMap[authorId]) {
        contributorMap[authorId] = { user: authorId, commits: 0, pullRequests: 0, reviews: 0, merges: 0 };
      }
      contributorMap[authorId].pullRequests += 1;

      if (pr.status === "merged" && pr.mergedBy) {
        const mergerId = pr.mergedBy.toString();
        if (!contributorMap[mergerId]) {
          contributorMap[mergerId] = { user: mergerId, commits: 0, pullRequests: 0, reviews: 0, merges: 0 };
        }
        contributorMap[mergerId].merges += 1;
      }
    });

    analytics.contributors = Object.values(contributorMap);
  }

  async generatePRAnalytics(repositoryId, analytics) {
    const prs = await PullRequest.find({ repository: repositoryId });
    const totalPRs = prs.length;
    const mergedPRs = prs.filter(pr => pr.status === "merged").length;
    const rejectedPRs = prs.filter(pr => pr.status === "closed").length;

    analytics.prMetrics = {
      totalPRs,
      mergedPRs,
      rejectedPRs,
      averageMergeTime: 0 // Mock for now, would require Date math on openedAt vs mergedAt
    };
  }

  async generateWorkflowAnalytics(repositoryId, analytics) {
    const workflows = await Workflow.find({ repository: repositoryId });
    const totalRuns = workflows.length;
    const successfulRuns = workflows.filter(w => w.status === "success").length;
    const failedRuns = workflows.filter(w => w.status === "failed").length;

    analytics.workflowMetrics = {
      totalRuns,
      successfulRuns,
      failedRuns,
      averageDuration: 0 // Mock for now
    };
  }

  calculateHealthScore(analytics) {
    let score = 100;

    // Workflow stability penalty
    if (analytics.workflowMetrics.totalRuns > 0) {
      const failRate = analytics.workflowMetrics.failedRuns / analytics.workflowMetrics.totalRuns;
      score -= Math.floor(failRate * 40); // Max 40 point penalty
    }

    // PR success penalty
    if (analytics.prMetrics.totalPRs > 0) {
      const rejectedRate = analytics.prMetrics.rejectedPRs / analytics.prMetrics.totalPRs;
      score -= Math.floor(rejectedRate * 20); // Max 20 point penalty
    }

    analytics.healthScore = Math.max(0, score);
  }
}

module.exports = new AnalyticsService();
