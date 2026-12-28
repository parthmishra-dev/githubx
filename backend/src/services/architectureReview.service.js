const ArchitectureReport = require("../models/architectureReport.model");
const realtimeService = require("./realtime.service");
const architectureKnowledgeGraphService = require("./architectureKnowledgeGraph.service");
const aiService = require("./ai.service");
const repositoryContext = require("./ai/repositoryContext.service");

class ArchitectureReviewService {
  async analyzeArchitecture(repositoryId) {
    realtimeService.io?.to(`repository:${repositoryId}`).emit("architecture-analysis-started", { repositoryId });

    let parsed;
    try {
        const rawContext = await repositoryContext.buildContext(repositoryId);
        parsed = await aiService.analyzeRepository(repositoryId, 'architectureReview');
    } catch (e) {
        console.error("AI Architecture Review failed:", e);
        realtimeService.io?.to(`repository:${repositoryId}`).emit("architecture-analysis-failed", { error: e.message });
        throw new Error(`Architecture analysis failed: ${e.message}`);
    }

    const overallHealthScore = Math.floor(
      ((parsed.scalabilityScore || 0) * 0.3) +
      ((parsed.technicalDebtScore || 0) * 0.3) +
      ((parsed.modularityScore || 0) * 0.2) +
      ((parsed.maintainabilityScore || 0) * 0.2)
    );

    const report = await ArchitectureReport.create({
      repository: repositoryId,
      architectureScore: overallHealthScore, 
      scalabilityScore: parsed.scalabilityScore || 0,
      maintainabilityScore: parsed.maintainabilityScore || 0,
      modularityScore: parsed.modularityScore || 0,
      technicalDebtScore: parsed.technicalDebtScore || 0,
      overallHealthScore,
      summary: parsed.summary || "Review complete.",
      recommendations: parsed.recommendations || "No recommendations."
    });

    realtimeService.io?.to(`repository:${repositoryId}`).emit("architecture-analysis-completed", { reportId: report._id });
    realtimeService.io?.to(`repository:${repositoryId}`).emit("architecture-health-updated", { overallHealthScore });

    return { report, dependencyGraph: null, scalability: null, debt: null };
  }
}

module.exports = new ArchitectureReviewService();
