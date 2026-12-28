class CostAnalyticsService {
  async getCostAnalytics() {
    return {
      efficiencyScore: 82, // Out of 100
      utilizationScore: 75,
      costIntelligenceScore: 90,
      monthlyGrowth: "+15%",
      topSpendingService: "Backend Database Cluster"
    };
  }

  async getCostHealth() {
    return {
      status: "HEALTHY",
      overallScore: 88,
      budgetCompliance: "92%",
      forecastAccuracy: "96%"
    };
  }
}

module.exports = new CostAnalyticsService();
