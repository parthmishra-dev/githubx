const ChangeRequest = require("../models/changeRequest.model");
const realtimeService = require("./realtime.service");

class ChangeManagementService {
  async createChangeRequest(title, description, riskLevel, releasePlanId) {
    const cr = await ChangeRequest.create({ title, description, riskLevel, releasePlan: releasePlanId });
    realtimeService.io?.emit("change-request-created", { changeRequestId: cr._id });
    return cr;
  }
}

module.exports = new ChangeManagementService();
