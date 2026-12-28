const releaseManagementService = require("../services/releaseManagement.service");
const releaseApprovalService = require("../services/releaseApproval.service");
const releaseRiskService = require("../services/releaseRisk.service");
const releaseVerificationService = require("../services/releaseVerification.service");
const releaseAnalyticsService = require("../services/releaseAnalytics.service");

class ReleaseManagementController {
  async createRelease(req, res) {
    try {
      const { name, version, repositories, services } = req.body;
      const release = await releaseManagementService.createRelease(name, version, repositories, services);
      return res.status(201).json({ success: true, release });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async getRelease(req, res) {
    try {
      const release = await releaseManagementService.getRelease(req.params.releaseId);
      return res.status(200).json({ success: true, release });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async updateRelease(req, res) {
    try {
      const release = await releaseManagementService.updateRelease(req.params.releaseId, req.body);
      return res.status(200).json({ success: true, release });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async scheduleRelease(req, res) {
    try {
      const { environment, scheduledTime } = req.body;
      const schedule = await releaseManagementService.scheduleRelease(req.params.releaseId, environment, scheduledTime);
      return res.status(200).json({ success: true, schedule });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async approveRelease(req, res) {
    try {
      const { approvalType, comments } = req.body;
      const approval = await releaseApprovalService.approveRelease(req.params.releaseId, req.user.id, approvalType, comments);
      return res.status(201).json({ success: true, approval });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async generateRiskReport(req, res) {
    try {
      const report = await releaseRiskService.generateRiskReport(req.params.releaseId);
      return res.status(200).json({ success: true, report });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async generateVerificationReport(req, res) {
    try {
      const verification = await releaseVerificationService.verifyDeployment(req.params.releaseId);
      return res.status(200).json({ success: true, verification });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async getReleaseAnalytics(req, res) {
    try {
      const analytics = await releaseAnalyticsService.generateAnalyticsReport();
      return res.status(200).json({ success: true, analytics });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }
}

module.exports = new ReleaseManagementController();
