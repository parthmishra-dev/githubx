const securityScannerService = require("../services/securityScanner.service");
const Vulnerability = require("../models/vulnerability.model");
const SecurityMetric = require("../models/securityMetric.model");
const remediationService = require("../services/remediation.service");

class SecurityScannerController {
  async scanRepository(req, res) {
    try {
      const result = await securityScannerService.scanRepository(req.params.repositoryId);
      return res.status(200).json({ success: true, ...result });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async getSecurityReport(req, res) {
    try {
      const vulns = await Vulnerability.find({ repository: req.params.repositoryId, category: "secret" });
      return res.status(200).json({ success: true, findings: vulns });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async getComplianceReport(req, res) {
    try {
      const vulns = await Vulnerability.find({ repository: req.params.repositoryId, category: "compliance" });
      return res.status(200).json({ success: true, findings: vulns });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }
  
  async getDependencyReport(req, res) {
    try {
      const vulns = await Vulnerability.find({ repository: req.params.repositoryId, category: "dependency" });
      return res.status(200).json({ success: true, findings: vulns });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async getRiskAssessment(req, res) {
    try {
      const metrics = await SecurityMetric.findOne({ repository: req.params.repositoryId }).sort({ createdAt: -1 });
      return res.status(200).json({ success: true, metrics });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async generateFix(req, res) {
    try {
      const issue = await remediationService.generateFix(req.params.vulnerabilityId);
      return res.status(200).json({ success: true, issue });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }
}

module.exports = new SecurityScannerController();
