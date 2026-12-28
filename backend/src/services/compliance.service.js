const ComplianceFramework = require("../models/complianceFramework.model");
const realtimeService = require("./realtime.service");

class ComplianceService {
  async getComplianceOverview() {
    return {
      overallComplianceScore: 88,
      frameworksMonitored: 3,
      controlsPassing: 145,
      controlsFailing: 12,
      lastEvaluated: new Date()
    };
  }

  async getFrameworkStatus() {
    let frameworks = await ComplianceFramework.find();
    if (frameworks.length === 0) {
      frameworks = [
        await ComplianceFramework.create({ name: "SOC 2 Type II", frameworkType: "SECURITY", controlsCount: 100, passingControls: 92 }),
        await ComplianceFramework.create({ name: "ISO 27001", frameworkType: "SECURITY", controlsCount: 114, passingControls: 105 }),
        await ComplianceFramework.create({ name: "GDPR", frameworkType: "PRIVACY", controlsCount: 50, passingControls: 45 })
      ];
    }
    return frameworks;
  }
}

module.exports = new ComplianceService();
