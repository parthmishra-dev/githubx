const incidentService = require("../services/incident.service");
const postmortemService = require("../services/postmortem.service");
const statusPageService = require("../services/statusPage.service");
const reliabilityAnalyticsService = require("../services/reliabilityAnalytics.service");

class IncidentController {
  async createIncident(req, res) {
    try {
      const { title, description, severity, affectedServices } = req.body;
      const incident = await incidentService.createIncident(title, description, severity, affectedServices);
      return res.status(201).json({ success: true, incident });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async getIncident(req, res) {
    try {
      const incident = await incidentService.getIncident(req.params.incidentId);
      return res.status(200).json({ success: true, incident });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async updateIncident(req, res) {
    try {
      const incident = await incidentService.updateIncident(req.params.incidentId, req.body);
      return res.status(200).json({ success: true, incident });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async resolveIncident(req, res) {
    try {
      const incident = await incidentService.resolveIncident(req.params.incidentId);
      return res.status(200).json({ success: true, incident });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async generatePostmortem(req, res) {
    try {
      const postmortem = await postmortemService.generatePostmortem(req.params.incidentId);
      return res.status(201).json({ success: true, postmortem });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async getReliabilityReport(req, res) {
    try {
      const report = await reliabilityAnalyticsService.generateReliabilityReport();
      return res.status(200).json({ success: true, report });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async getServiceStatus(req, res) {
    try {
      const status = await statusPageService.getServiceStatus();
      return res.status(200).json({ success: true, status });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }
}

module.exports = new IncidentController();
