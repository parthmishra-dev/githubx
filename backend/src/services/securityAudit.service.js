const SecurityEvent = require("../models/securityEvent.model");
const realtimeService = require("./realtime.service");
const auditService = require("./audit.service");

class SecurityAuditService {
  async triggerSecurityEvent(data) {
    const event = await SecurityEvent.create(data);

    // Also cast to universal audit log
    await auditService.createAuditLog({
      eventType: "SECURITY_EVENT",
      entityType: "Security",
      entityId: event._id,
      user: data.user,
      organization: data.organization,
      repository: data.repository,
      metadata: { description: data.description },
      severity: data.severity,
    });

    if (data.organization) {
      realtimeService.io?.to(`organization:${data.organization}`).emit("security:alert", event);
    }

    return event;
  }

  async recordFailedLogin(userId, ipAddress) {
    return await this.triggerSecurityEvent({
      eventType: "FAILED_LOGIN",
      user: userId,
      description: `Failed login attempt from IP: ${ipAddress}`,
      severity: "high",
    });
  }

  async recordPermissionEscalation(userId, targetUserId, organizationId) {
    return await this.triggerSecurityEvent({
      eventType: "PERMISSION_ESCALATION",
      user: userId,
      organization: organizationId,
      description: `Attempted or executed permission escalation on user: ${targetUserId}`,
      severity: "critical",
    });
  }

  async recordUnauthorizedAccess(userId, repositoryId, endpoint) {
    return await this.triggerSecurityEvent({
      eventType: "UNAUTHORIZED_ACCESS",
      user: userId,
      repository: repositoryId,
      description: `Unauthorized access attempt to endpoint: ${endpoint}`,
      severity: "high",
    });
  }

  async recordWorkflowViolation(userId, repositoryId, workflowId) {
    return await this.triggerSecurityEvent({
      eventType: "WORKFLOW_DENIED",
      user: userId,
      repository: repositoryId,
      description: `User attempted to execute restricted workflow: ${workflowId}`,
      severity: "high",
    });
  }

  async recordDeploymentViolation(userId, repositoryId, environment) {
    return await this.triggerSecurityEvent({
      eventType: "DEPLOYMENT_DENIED",
      user: userId,
      repository: repositoryId,
      description: `User denied deployment access to environment: ${environment}`,
      severity: "critical",
    });
  }

  async generateSecurityAlerts(organizationId) {
    const unhandled = await SecurityEvent.find({ organization: organizationId, resolved: false });
    return unhandled;
  }
}

module.exports = new SecurityAuditService();
