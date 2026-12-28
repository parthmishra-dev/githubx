const complianceService = require("../services/compliance.service");
const riskManagementService = require("../services/riskManagement.service");
const evidenceCollectionService = require("../services/evidenceCollection.service");
const auditAutomationService = require("../services/auditAutomation.service");
const governanceService = require("../services/governance.service");

class ComplianceController {
  async getComplianceOverview(req, res) {
    try {
      const overview = await complianceService.getComplianceOverview();
      return res.status(200).json({ success: true, overview });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async getFrameworkStatus(req, res) {
    try {
      const frameworks = await complianceService.getFrameworkStatus();
      return res.status(200).json({ success: true, frameworks });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async getRiskRegister(req, res) {
    try {
      const risks = await riskManagementService.getRiskRegister();
      return res.status(200).json({ success: true, risks });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async getAuditStatus(req, res) {
    try {
      const audits = await auditAutomationService.getAuditStatus();
      return res.status(200).json({ success: true, audits });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async getEvidenceReports(req, res) {
    try {
      const evidence = await evidenceCollectionService.getEvidenceReports();
      return res.status(200).json({ success: true, evidence });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async getGovernanceMetrics(req, res) {
    try {
      const governance = await governanceService.getGovernanceMetrics();
      return res.status(200).json({ success: true, governance });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async getTrustCenter(req, res) {
    try {
      const trust = await governanceService.getTrustCenter();
      return res.status(200).json({ success: true, trust });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async getComplianceHealth(req, res) {
    try {
      const health = await governanceService.getComplianceHealth();
      return res.status(200).json({ success: true, health });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }
}

module.exports = new ComplianceController();
