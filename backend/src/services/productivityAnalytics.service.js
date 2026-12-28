const ProductivityMetric = require("../models/productivityMetric.model");

class ProductivityAnalyticsService {
  async calculateProductivity(teamId) {
    // In a production app, this aggregates Jira tickets, Git commits, and PR merges.
    // For testing, we mock data representing a highly active team.
    const metrics = await ProductivityMetric.create({
      team: teamId,
      velocity: 45, // points per week
      throughput: 12, // deployments per week
      reviewRate: 8.5, // average PRs reviewed per dev
      issueResolutionRate: 92, // 92% of bugs closed within SLA
    });
    
    return metrics;
  }
}

module.exports = new ProductivityAnalyticsService();
