const AuditLog = require("../models/auditLog.model");
const SecurityEvent = require("../models/securityEvent.model");
const realtimeService = require("./realtime.service");

class AuditService {
  async createAuditLog({
    eventType,
    entityType,
    entityId,
    user = null,
    organization = null,
    repository = null,
    team = null,
    project = null,
    issue = null,
    metadata = {},
    severity = "info",
    ipAddress = null,
    userAgent = null,
  }) {
    try {
      const log = await AuditLog.create({
        eventType,
        entityType,
        entityId,
        user,
        organization,
        repository,
        team,
        project,
        issue,
        metadata,
        severity,
        ipAddress,
        userAgent,
      });

      if (repository) {
        realtimeService.io?.to(`repository:${repository}`).emit("audit:created", log);
      }
      return log;
    } catch (error) {
      console.log("Failed to create audit log:", error);
    }
  }

  async getRepositoryAuditLogs(repositoryId) {
    return await AuditLog.find({ repository: repositoryId })
      .populate("user", "username email")
      .sort({ createdAt: -1 })
      .limit(500);
  }

  async getUserAuditLogs(userId) {
    return await AuditLog.find({ user: userId })
      .sort({ createdAt: -1 })
      .limit(500);
  }

  async getOrganizationAuditLogs(organizationId) {
    return await AuditLog.find({ organization: organizationId })
      .populate("user", "username email")
      .populate("repository", "name")
      .sort({ createdAt: -1 })
      .limit(1000);
  }

  async getTeamAuditLogs(teamId) {
    return await AuditLog.find({ team: teamId })
      .populate("user", "username email")
      .sort({ createdAt: -1 })
      .limit(500);
  }

  async getProjectAuditLogs(projectId) {
    return await AuditLog.find({ project: projectId })
      .populate("user", "username email")
      .sort({ createdAt: -1 })
      .limit(500);
  }

  async getIssueAuditLogs(issueId) {
    return await AuditLog.find({ issue: issueId })
      .populate("user", "username email")
      .sort({ createdAt: -1 })
      .limit(200);
  }

  async getSecurityEvents(filters = {}) {
    return await SecurityEvent.find(filters)
      .populate("user", "username email")
      .sort({ createdAt: -1 });
  }

  async deleteExpiredLogs(days = 90) {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    
    // In strict enterprise mode, logs might be moved to cold storage instead of deleted. 
    // Here we hard-delete old standard info logs.
    await AuditLog.deleteMany({
      severity: "info",
      createdAt: { $lt: cutoff }
    });
  }
}

module.exports = new AuditService();
