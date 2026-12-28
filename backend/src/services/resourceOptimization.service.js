const OptimizationRecommendation = require("../models/optimizationRecommendation.model");
const llmService = require("./llm.service");
const realtimeService = require("./realtime.service");

class ResourceOptimizationService {
  async getOptimizationRecommendations() {
    // Stub: Simulate AI finding bloated clusters
    const wasteData = {
      idleDatabases: ["staging-db-02"],
      overProvisionedPods: [{ name: "auth-service", currentCPU: "4 cores", p99Usage: "0.2 cores" }]
    };

    const aiRecommendation = await llmService.generateResponse(
      `Analyze the following resource usage and provide FinOps optimization recommendations: ${JSON.stringify(wasteData)}`,
      { repoName: "FinOpsAgent" }
    );

    const rec = await OptimizationRecommendation.create({
      resource: "auth-service K8s Deployment",
      recommendation: "Rightsize CPU limits from 4 cores to 0.5 cores. Terminate idle staging-db-02.",
      potentialSavings: 850.00,
      priority: "HIGH"
    });

    realtimeService.io?.emit("optimization-recommendation-created", { recommendationId: rec._id });

    return { recommendations: [rec], aiAnalysis: aiRecommendation };
  }
}

module.exports = new ResourceOptimizationService();
