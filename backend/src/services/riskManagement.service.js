const Risk = require("../models/risk.model");
const llmService = require("./llm.service");
const realtimeService = require("./realtime.service");

class RiskManagementService {
  async getRiskRegister() {
    let risks = await Risk.find();
    if (risks.length === 0) {
      const mockRiskContext = "Production Database unencrypted at rest; S3 bucket open to public read.";
      const analysis = await llmService.generateResponse(
        `Generate a compliance risk assessment based on the following context: ${mockRiskContext}`,
        { repoName: "ComplianceAgent" }
      );

      risks = [
        await Risk.create({
          title: "Unencrypted Database",
          description: analysis,
          severity: "CRITICAL",
          impact: "HIGH",
          likelihood: "MEDIUM",
          status: "IDENTIFIED",
          owner: "Data Engineering"
        })
      ];
      realtimeService.io?.emit("risk-created", { riskId: risks[0]._id });
    }
    return risks;
  }
}

module.exports = new RiskManagementService();
