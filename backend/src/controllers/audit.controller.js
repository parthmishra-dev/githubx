const auditService = require("../services/audit.service");
const securityAuditService = require("../services/securityAudit.service");
const complianceService = require("../services/compliance.service");

class AuditController {
  async getRepositoryAuditLogs(req, res) {
    try {
      const logs = await auditService.getRepositoryAuditLogs(req.params.repositoryId);
      return res.status(200).json({ success: true, logs });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async getUserAuditLogs(req, res) {
    try {
      // Security Check: Users should typically only view their own logs, or org admins view them.
      // Assuming RBAC middleware handled access.
      const logs = await auditService.getUserAuditLogs(req.params.userId);
      return res.status(200).json({ success: true, logs });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async getOrganizationAuditLogs(req, res) {
    try {
      const logs = await auditService.getOrganizationAuditLogs(req.params.organizationId);
      return res.status(200).json({ success: true, logs });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async getTeamAuditLogs(req, res) {
    try {
      const logs = await auditService.getTeamAuditLogs(req.params.teamId);
      return res.status(200).json({ success: true, logs });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async getProjectAuditLogs(req, res) {
    try {
      const logs = await auditService.getProjectAuditLogs(req.params.projectId);
      return res.status(200).json({ success: true, logs });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async getIssueAuditLogs(req, res) {
    try {
      const logs = await auditService.getIssueAuditLogs(req.params.issueId);
      return res.status(200).json({ success: true, logs });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async getSecurityEvents(req, res) {
    try {
      // Expected org ID via query for scoping
      const orgId = req.query.organizationId;
      const events = await auditService.getSecurityEvents(orgId ? { organization: orgId } : {});
      return res.status(200).json({ success: true, events });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async getComplianceReport(req, res) {
    try {
      const orgId = req.query.organizationId;
      const repoId = req.query.repositoryId;
      
      let report = null;
      if (orgId) {
        report = await complianceService.generateOrganizationReport(orgId);
      } else if (repoId) {
        report = await complianceService.generateRepositoryReport(repoId);
      } else {
        return res.status(400).json({ success: false, message: "Must provide organizationId or repositoryId query param" });
      }

      return res.status(200).json({ success: true, report });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }
}

module.exports = new AuditController();
