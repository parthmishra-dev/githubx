const SecurityReport = require("../models/securityReport.model");
const Vulnerability = require("../models/vulnerability.model");
const realtimeService = require("./realtime.service");
const riskAssessmentService = require("./riskAssessment.service");
const aiService = require("./ai.service");

class SecurityScannerService {
  async scanRepository(repositoryId) {
    realtimeService.io?.to(`repository:${repositoryId}`).emit("security-scan-started", { repositoryId });

    let allDetected = [];
    try {
        allDetected = await aiService.analyzeRepository(repositoryId, 'securityScan');
    } catch (e) {
        console.error("AI Security Scan failed:", e);
        allDetected = [
          { file: "unknown", category: "scan-failed", severity: "low", description: "AI security scan failed.", risk: "unknown", recommendation: "Check API key and quota." }
        ];
    }
    
    // Clear old vulnerabilities
    await Vulnerability.deleteMany({ repository: repositoryId });

    const vulnerabilities = [];
    for (const defect of allDetected) {
      const vuln = await Vulnerability.create({
        repository: repositoryId,
        file: defect.file || "unknown",
        category: defect.category || "general",
        severity: defect.severity || "medium",
        description: defect.description || "Unknown vulnerability detected.",
        risk: defect.risk || "unknown",
        recommendation: defect.recommendation || "Review code manually.",
      });
      vulnerabilities.push(vuln._id);
    }

    const vulnsData = await Vulnerability.find({ _id: { $in: vulnerabilities } });
    const { metrics, riskLevel } = await riskAssessmentService.calculateRiskScores(repositoryId, vulnsData);

    const report = await SecurityReport.create({
      repository: repositoryId,
      scanType: "repository",
      riskLevel: riskLevel,
      securityScore: metrics.overallScore,
      findings: vulnerabilities,
      status: "completed",
    });

    realtimeService.io?.to(`repository:${repositoryId}`).emit("security-scan-completed", { reportId: report._id });
    realtimeService.io?.to(`repository:${repositoryId}`).emit("risk-assessment-generated", { riskLevel, score: metrics.overallScore });

    return { report, metrics };
  }
}

module.exports = new SecurityScannerService();
