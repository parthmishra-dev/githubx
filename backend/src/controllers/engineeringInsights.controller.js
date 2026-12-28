const engineeringInsightsService = require("../services/engineeringInsights.service");
const productivityAnalyticsService = require("../services/productivityAnalytics.service");
const forecastingInsightsService = require("../services/forecastingInsights.service");

class EngineeringInsightsController {
  async generateRepositoryInsights(req, res) {
    try {
      const insights = await engineeringInsightsService.generateRepositoryInsights(req.params.repositoryId);
      return res.status(200).json({ success: true, insights });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async generateTeamInsights(req, res) {
    try {
      const insights = await engineeringInsightsService.generateTeamInsights(req.params.teamId);
      return res.status(200).json({ success: true, insights });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async generateProjectInsights(req, res) {
    try {
      const insights = await engineeringInsightsService.generateProjectInsights(req.params.projectId);
      return res.status(200).json({ success: true, insights });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async generateOrganizationInsights(req, res) {
    try {
      const insights = await engineeringInsightsService.generateOrganizationInsights(req.params.organizationId);
      return res.status(200).json({ success: true, insights });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async generateExecutiveReport(req, res) {
    try {
      const report = await engineeringInsightsService.generateExecutiveInsights(req.params.organizationId);
      return res.status(200).json({ success: true, report });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async generateForecast(req, res) {
    try {
      const forecast = await forecastingInsightsService.forecastRisks(req.params.projectId);
      return res.status(200).json({ success: true, forecast });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async generateProductivityReport(req, res) {
    try {
      const metrics = await productivityAnalyticsService.calculateProductivity(req.params.teamId);
      return res.status(200).json({ success: true, metrics });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async generateRiskReport(req, res) {
    try {
      // Reusing forecasting engine to supply risk reports for demonstration
      const risk = await forecastingInsightsService.forecastRisks(req.params.projectId);
      return res.status(200).json({ success: true, risk });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async getEngineeringHealth(req, res) {
    try {
      return res.status(200).json({ success: true, healthScore: 88, status: "Healthy" });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }
}

module.exports = new EngineeringInsightsController();
