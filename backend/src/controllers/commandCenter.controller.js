const platformHealthService = require("../services/platformHealth.service");
const commandCenterAnalyticsService = require("../services/commandCenterAnalytics.service");
const kpiEngineService = require("../services/kpiEngine.service");
const executiveReportingService = require("../services/executiveReporting.service");
const correlationEngineService = require("../services/correlationEngine.service");

class CommandCenterController {
  async getPlatformOverview(req, res) {
    try {
      const overview = await platformHealthService.getPlatformOverview();
      return res.status(200).json({ success: true, overview });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async getExecutiveDashboard(req, res) {
    try {
      const health = await platformHealthService.getPlatformOverview();
      const kpis = await kpiEngineService.getKPIReport();
      const correlations = await correlationEngineService.getCorrelations();

      return res.status(200).json({
        success: true,
        executive: { health, kpis, correlations }
      });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async getOperationalDashboard(req, res) {
    try {
      const operations = await commandCenterAnalyticsService.getOperationalDashboard();
      return res.status(200).json({ success: true, operations });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async getSecurityDashboard(req, res) {
    try {
      const security = await commandCenterAnalyticsService.getSecurityDashboard();
      return res.status(200).json({ success: true, security });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async getComplianceDashboard(req, res) {
    try {
      const compliance = await commandCenterAnalyticsService.getComplianceDashboard();
      return res.status(200).json({ success: true, compliance });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async getFinancialDashboard(req, res) {
    try {
      const financial = await commandCenterAnalyticsService.getFinancialDashboard();
      return res.status(200).json({ success: true, financial });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async getKPIReport(req, res) {
    try {
      const kpis = await kpiEngineService.getKPIReport();
      return res.status(200).json({ success: true, kpis });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async getEnterpriseHealth(req, res) {
    try {
      const health = await platformHealthService.getPlatformOverview();
      return res.status(200).json({ success: true, health });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async generateExecutiveReport(req, res) {
    try {
      const report = await executiveReportingService.generateExecutiveReport();
      return res.status(201).json({ success: true, report });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }
}

module.exports = new CommandCenterController();
