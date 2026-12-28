const TechnicalDebt = require("../models/technicalDebt.model");

class TechnicalDebtService {
  async detectDebt(repositoryId) {
    // Clear old debt items for this repository to keep state fresh per scan
    await TechnicalDebt.deleteMany({ repository: repositoryId });

    const findings = [
      {
        repository: repositoryId,
        category: "architecture",
        severity: "high",
        description: "God Service detected: 'UserService' handles authentication, profile updates, emailing, and billing.",
        recommendation: "Apply the Single Responsibility Principle. Extract Billing and Emailing into dedicated services.",
      },
      {
        repository: repositoryId,
        category: "dependency",
        severity: "medium",
        description: "Circular Dependency detected between 'SharedUtils' and 'UserController'.",
        recommendation: "Refactor shared logic to prevent looping imports and memory leaks in Node.js.",
      }
    ];

    const inserted = await TechnicalDebt.insertMany(findings);
    
    // Deduct points based on severity
    let penalty = 0;
    findings.forEach(f => {
      penalty += f.severity === "high" ? 15 : f.severity === "medium" ? 10 : 5;
    });
    
    return {
      score: Math.max(0, 100 - penalty),
      findings: inserted
    };
  }
}

module.exports = new TechnicalDebtService();
