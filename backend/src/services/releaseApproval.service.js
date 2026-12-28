const ReleaseApproval = require("../models/releaseApproval.model");
const ReleaseAudit = require("../models/releaseAudit.model");
const realtimeService = require("./realtime.service");

class ReleaseApprovalService {
  async approveRelease(releaseId, approverId, approvalType, comments = "") {
    const approval = await ReleaseApproval.create({
      releasePlan: releaseId,
      approver: approverId,
      approvalType,
      status: "APPROVED",
      comments
    });

    await ReleaseAudit.create({
      releasePlan: releaseId,
      eventType: "APPROVED",
      actor: approverId,
      metadata: { approvalType, comments }
    });

    realtimeService.io?.emit("release-approved", { releaseId, approvalType });
    return approval;
  }
}

module.exports = new ReleaseApprovalService();
