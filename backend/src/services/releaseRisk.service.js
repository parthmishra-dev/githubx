const llmService = require("./llm.service");
const ReleasePlan = require("../models/releasePlan.model");
const realtimeService = require("./realtime.service");

class ReleaseRiskService {
  async generateRiskReport(releaseId) {
    const release = await ReleasePlan.findById(releaseId);
    if (!release) throw new Error("Release not found");

    const prompt = `Evaluate the deployment risks for release version ${release.version} containing services: ${release.services.join(", ")}. Identify any potential infrastructure or security risks and recommend mitigations.`;
    
    const riskAssessment = await llmService.generateResponse(prompt, { repoName: "ReleaseGovernance" });

    realtimeService.io?.emit("risk-analysis-completed", { releaseId });

    return {
      releaseId,
      riskLevel: "MEDIUM",
      assessment: riskAssessment
    };
  }
}

module.exports = new ReleaseRiskService();
