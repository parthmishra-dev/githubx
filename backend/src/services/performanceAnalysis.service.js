class PerformanceAnalysisService {
  async detectBugs(repositoryId) {
    // In a real scenario, this uses control flow graphs to detect N+1 loops
    return [
      {
        file: "src/services/repo.service.js",
        lineNumber: 112,
        category: "performance",
        severity: "high",
        explanation: "Potential N+1 database query detected inside a map loop.",
      }
    ];
  }
}

module.exports = new PerformanceAnalysisService();
