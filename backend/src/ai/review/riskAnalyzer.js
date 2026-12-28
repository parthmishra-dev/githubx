class RiskAnalyzer {
  analyze(summary) {
    let riskLevel = "low";

    if (
      summary.totalChanges > 10
    ) {
      riskLevel = "medium";
    }

    if (
      summary.totalChanges > 25
    ) {
      riskLevel = "high";
    }

    return riskLevel;
  }
}

module.exports =
  new RiskAnalyzer();