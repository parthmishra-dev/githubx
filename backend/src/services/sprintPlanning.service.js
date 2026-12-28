const SprintPlan = require("../models/sprintPlan.model");
const realtimeService = require("./realtime.service");
const velocityAnalysisService = require("./velocityAnalysis.service");
const capacityPlanningService = require("./capacityPlanning.service");
const riskAnalysisService = require("./riskAnalysis.service");
const forecastingService = require("./forecasting.service");
const llmService = require("./llm.service");

class SprintPlanningService {
  async generateSprintPlan(projectId) {
    realtimeService.io?.to(`project:${projectId}`).emit("sprint-plan-started", { projectId });

    // 1. Gather Analytics
    const [velocity, capacity, risk] = await Promise.all([
      velocityAnalysisService.calculateVelocity(projectId),
      capacityPlanningService.analyzeCapacity(projectId),
      riskAnalysisService.detectRisks(projectId)
    ]);

    // 2. Forecast Delivery
    const forecast = await forecastingService.forecastProjectCompletion(projectId, velocity);

    // 3. Formulate Sprint Scope (Mocked issues for demonstration)
    const recommendedIssues = [
      { issueId: "ISSUE-101", title: "Implement API Rate Limiting", storyPoints: 8, assignee: "Backend-Dev-1" },
      { issueId: "ISSUE-102", title: "Migrate to Redis Cache", storyPoints: 13, assignee: "Backend-Dev-2" },
      { issueId: "ISSUE-103", title: "Update User Dashboard UI", storyPoints: 5, assignee: "Frontend-Dev-1" }
    ];

    const allocatedPoints = recommendedIssues.reduce((sum, issue) => sum + issue.storyPoints, 0);

    // 4. Generate AI Recommendations
    const prompt = `Generate sprint planning recommendations based on: Capacity(${capacity.availableCapacity} points), Allocated(${allocatedPoints} points), Risk Score(${risk.riskScore}). Suggest optimizations.`;
    const recommendations = await llmService.generateResponse(prompt, { repoName: "SprintContext" });

    // 5. Store Plan
    const sprintPlan = await SprintPlan.create({
      project: projectId,
      sprintId: `SPRINT-${Date.now()}`,
      issues: recommendedIssues,
      capacity: {
        totalPoints: capacity.availableCapacity,
        allocatedPoints
      },
      recommendations,
      riskScore: risk.riskScore,
      deliveryForecast: forecast.estimatedCompletion
    });

    realtimeService.io?.to(`project:${projectId}`).emit("sprint-plan-generated", { planId: sprintPlan._id });
    
    return { sprintPlan, velocity, capacity, risk, forecast };
  }

  async optimizeSprint(sprintId) {
    const prompt = `Analyze current sprint allocation and suggest load balancing improvements to ensure we hit the burndown target.`;
    const optimization = await llmService.generateResponse(prompt, { repoName: "OptimizeContext" });
    return optimization;
  }
}

module.exports = new SprintPlanningService();
