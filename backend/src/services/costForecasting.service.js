const CostForecast = require("../models/costForecast.model");
const llmService = require("./llm.service");
const realtimeService = require("./realtime.service");

class CostForecastingService {
  async forecastCosts() {
    // AI predicts future costs based on mock historical metrics
    const historicalData = { lastMonth: 12000, currentMonthMTD: 14500, growthRate: "15%" };
    
    const analysis = await llmService.generateResponse(
      `Based on this billing data: ${JSON.stringify(historicalData)}, project the infrastructure cost for NEXT_MONTH and explain the primary drivers of growth.`,
      { repoName: "FinOpsAgent" }
    );

    const forecast = await CostForecast.create({
      scope: "ORGANIZATION",
      scopeId: "org-global",
      forecastPeriod: "NEXT_MONTH",
      predictedCost: 16675.00,
      confidenceScore: 85
    });

    realtimeService.io?.emit("forecast-generated", { forecastId: forecast._id });

    return { forecast, analysis };
  }
}

module.exports = new CostForecastingService();
