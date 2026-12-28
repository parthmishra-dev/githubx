class VelocityAnalysisService {
  async calculateVelocity(projectId) {
    // In a production system, this aggregates historical sprint data (completed story points / sprint count).
    // Mock implementation for the test suite:
    return {
      averageVelocity: 42, // points per sprint
      trend: "increasing",
      confidence: 85
    };
  }
}

module.exports = new VelocityAnalysisService();
