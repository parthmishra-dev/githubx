const llmService = require("./llm.service");
const ExecutiveReport = require("../models/executiveReport.model");
const realtimeService = require("./realtime.service");

class AIExecutiveAssistantService {
  async generateExecutiveSummary() {
    const rawMetricsContext = {
      health: "92/100",
      activeIncidents: 1,
      deploymentFreq: "4.5/day",
      monthlySpend: "$14500",
      budgetStatus: "WARNING"
    };

    const analysis = await llmService.generateResponse(
      `Generate a strategic executive board summary based on the following enterprise platform metrics: ${JSON.stringify(rawMetricsContext)}`,
      { repoName: "ExecutiveAssistantAgent" }
    );

    const report = await ExecutiveReport.create({
      reportType: "BOARD_SUMMARY",
      summary: analysis,
      metrics: rawMetricsContext,
      recommendations: ["Optimize database costs to resolve budget warning", "Maintain current deployment frequency"]
    });

    realtimeService.io?.emit("executive-report-generated", { reportId: report._id });

    return report;
  }
}

module.exports = new AIExecutiveAssistantService();
