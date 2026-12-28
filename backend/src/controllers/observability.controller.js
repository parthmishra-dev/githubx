const logManagementService = require("../services/logManagement.service");
const metricsService = require("../services/metrics.service");
const tracingService = require("../services/tracing.service");
const alertingService = require("../services/alerting.service");
const apmService = require("../services/apm.service");
const reliabilityService = require("../services/reliability.service");
const anomalyDetectionService = require("../services/anomalyDetection.service");

class ObservabilityController {
  async getLogs(req, res) {
    try {
      const logs = await logManagementService.searchLogs(req.query);
      return res.status(200).json({ success: true, logs });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async getMetrics(req, res) {
    try {
      const metrics = await metricsService.getMetrics(req.query.service || "global");
      return res.status(200).json({ success: true, metrics });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async getTraces(req, res) {
    try {
      const traces = await tracingService.getTraces(req.query.service || "global");
      return res.status(200).json({ success: true, traces });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async getAlerts(req, res) {
    try {
      const alerts = await alertingService.getActiveAlerts();
      return res.status(200).json({ success: true, alerts });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async getHealthReport(req, res) {
    return res.status(200).json({ success: true, message: "Health Report (stub)" });
  }

  async getPerformanceReport(req, res) {
    try {
      const report = await apmService.generatePerformanceReport(req.params.serviceId);
      return res.status(200).json({ success: true, report });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async getReliabilityReport(req, res) {
    try {
      const report = await reliabilityService.generateReliabilityReport(req.params.serviceId);
      return res.status(200).json({ success: true, report });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async analyzeAnomalies(req, res) {
    try {
      const anomalies = await anomalyDetectionService.detectAnomalies(req.params.serviceId);
      return res.status(200).json({ success: true, anomalies });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }
}

module.exports = new ObservabilityController();
