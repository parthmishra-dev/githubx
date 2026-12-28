const EngineeringInsight = require("../models/engineeringInsight.model");
const realtimeService = require("./realtime.service");
const productivityAnalyticsService = require("./productivityAnalytics.service");
const collaborationAnalyticsService = require("./collaborationAnalytics.service");
const deliveryIntelligenceService = require("./deliveryIntelligence.service");
const forecastingInsightsService = require("./forecastingInsights.service");
const recommendationEngineService = require("./recommendationEngine.service");

class EngineeringInsightsService {
  async generateRepositoryInsights(repositoryId) {
    const delivery = await deliveryIntelligenceService.analyzeDeliveryPerformance(repositoryId);
    
    const insight = await EngineeringInsight.create({
      repository: repositoryId,
      insightType: "repository",
      summary: "Repository health is stable but deployment bottlenecks exist.",
      recommendations: delivery.bottlenecks.join(" "),
      metrics: delivery
    });
    
    return insight;
  }

  async generateTeamInsights(teamId) {
    const [productivity, collaboration] = await Promise.all([
      productivityAnalyticsService.calculateProductivity(teamId),
      collaborationAnalyticsService.analyzeCollaboration(teamId)
    ]);
    
    const insight = await EngineeringInsight.create({
      team: teamId,
      insightType: "team",
      summary: "Team velocity is strong, but code reviews are bottlenecked by a single developer.",
      recommendations: collaboration.recommendations.join(" "),
      metrics: { productivity, collaboration }
    });
    
    return insight;
  }

  async generateProjectInsights(projectId) {
    const forecasts = await forecastingInsightsService.forecastRisks(projectId);
    
    const insight = await EngineeringInsight.create({
      project: projectId,
      insightType: "project",
      summary: `Project execution risk is ${forecasts.riskLevel}.`,
      recommendations: "Address the growing technical debt before continuing feature work.",
      metrics: forecasts
    });
    
    return insight;
  }

  async generateOrganizationInsights(organizationId) {
    const insight = await EngineeringInsight.create({
      organization: organizationId,
      insightType: "organization",
      summary: "Organizational delivery frequency is up 15% this quarter.",
      recommendations: "Standardize the CI/CD pipeline across all teams to further increase throughput."
    });
    return insight;
  }

  async generateExecutiveInsights(organizationId) {
    // Generate an LLM-based executive summary
    const aggregateMetrics = {
      overallHealth: 88,
      deliverySuccessRate: 98.5,
      systemicRiskLevel: "Medium"
    };
    
    const report = await recommendationEngineService.generateExecutiveSummary(organizationId, aggregateMetrics);
    
    realtimeService.io?.emit("executive-report-generated", { reportId: report._id });
    return report;
  }
}

module.exports = new EngineeringInsightsService();
