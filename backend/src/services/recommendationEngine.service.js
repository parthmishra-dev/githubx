const llmService = require("./llm.service");
const EngineeringReport = require("../models/engineeringReport.model");

class RecommendationEngineService {
  async generateExecutiveSummary(organizationId, metrics) {
    const prompt = `Based on the organizational engineering metrics: ${JSON.stringify(metrics)}, generate an executive-level summary and strategic recommendations for the CTO.`;
    const summary = await llmService.generateResponse(prompt, { repoName: "ExecContext" });
    
    const report = await EngineeringReport.create({
      reportType: "executive",
      scope: organizationId,
      summary,
      metrics,
      recommendations: "Shift resources to modernize the monolithic PaymentService to prevent upcoming deployment bottlenecks."
    });

    return report;
  }
}

module.exports = new RecommendationEngineService();
