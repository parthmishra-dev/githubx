const RepositoryHealth = require("../models/repositoryHealth.model");

class RepositoryHealthService {
  async calculateHealthScores(repositoryId, issues) {
    let securityPenalty = 0;
    let performancePenalty = 0;
    let maintainabilityPenalty = 0;
    
    issues.forEach(issue => {
      let penalty = issue.severity === "critical" ? 15 : issue.severity === "high" ? 10 : issue.severity === "medium" ? 5 : 2;
      
      if (issue.category === "security") securityPenalty += penalty;
      else if (issue.category === "performance") performancePenalty += penalty;
      else if (issue.category === "maintainability" || issue.category === "dead-code") maintainabilityPenalty += penalty;
    });

    const securityScore = Math.max(0, 100 - securityPenalty);
    const performanceScore = Math.max(0, 100 - performancePenalty);
    const maintainabilityScore = Math.max(0, 100 - maintainabilityPenalty);
    const architectureScore = Math.max(0, 100 - (maintainabilityPenalty / 2));
    const qualityScore = Math.max(0, 100 - (securityPenalty + performancePenalty + maintainabilityPenalty) / 3);
    
    const overallScore = Math.round(
      (securityScore * 0.4) + 
      (performanceScore * 0.2) + 
      (maintainabilityScore * 0.2) + 
      (qualityScore * 0.2)
    );

    const health = await RepositoryHealth.create({
      repository: repositoryId,
      securityScore,
      performanceScore,
      maintainabilityScore,
      architectureScore,
      qualityScore,
      overallScore,
    });

    return health;
  }
}

module.exports = new RepositoryHealthService();
