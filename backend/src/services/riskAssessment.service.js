const SecurityMetric = require("../models/securityMetric.model");

class RiskAssessmentService {
  async calculateRiskScores(repositoryId, vulnerabilities) {
    let dependencyPenalty = 0;
    let compliancePenalty = 0;
    let authPenalty = 0;
    let infrastructurePenalty = 0;
    
    let criticalCount = 0;
    let highCount = 0;

    vulnerabilities.forEach(vuln => {
      let penalty = vuln.severity === "critical" ? 25 : vuln.severity === "high" ? 15 : vuln.severity === "medium" ? 5 : 2;
      
      if (vuln.severity === "critical") criticalCount++;
      if (vuln.severity === "high") highCount++;

      if (vuln.category === "secret" || vuln.category === "authentication" || vuln.category === "authorization") authPenalty += penalty;
      else if (vuln.category === "dependency") dependencyPenalty += penalty;
      else if (vuln.category === "compliance") compliancePenalty += penalty;
      else infrastructurePenalty += penalty;
    });

    const authenticationScore = Math.max(0, 100 - authPenalty);
    const dependencyScore = Math.max(0, 100 - dependencyPenalty);
    const complianceScore = Math.max(0, 100 - compliancePenalty);
    const infrastructureScore = Math.max(0, 100 - infrastructurePenalty);
    const authorizationScore = Math.max(0, 100 - (authPenalty / 2));
    
    const overallScore = Math.round(
      (authenticationScore * 0.4) + 
      (dependencyScore * 0.2) + 
      (complianceScore * 0.2) + 
      (infrastructureScore * 0.1) +
      (authorizationScore * 0.1)
    );

    let riskLevel = "safe";
    if (criticalCount > 0) riskLevel = "critical";
    else if (highCount > 0) riskLevel = "high";
    else if (overallScore < 75) riskLevel = "medium";
    else if (overallScore < 90) riskLevel = "low";

    const metrics = await SecurityMetric.create({
      repository: repositoryId,
      authenticationScore,
      authorizationScore,
      dependencyScore,
      infrastructureScore,
      complianceScore,
      overallScore,
    });

    return { metrics, riskLevel };
  }
}

module.exports = new RiskAssessmentService();
