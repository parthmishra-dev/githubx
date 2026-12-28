const costCollectionService = require("../services/costCollection.service");
const budgetService = require("../services/budget.service");
const costForecastingService = require("../services/costForecasting.service");
const resourceOptimizationService = require("../services/resourceOptimization.service");
const costAllocationService = require("../services/costAllocation.service");
const costAnalyticsService = require("../services/costAnalytics.service");

class CostIntelligenceController {
  async getCostOverview(req, res) {
    try {
      // Stubing collection process
      await costCollectionService.collectCosts();
      const overview = await costCollectionService.getCostOverview();
      return res.status(200).json({ success: true, overview });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async getBudgetStatus(req, res) {
    try {
      const budget = await budgetService.getBudgetStatus();
      return res.status(200).json({ success: true, budget });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async getForecast(req, res) {
    try {
      const forecastData = await costForecastingService.forecastCosts();
      return res.status(200).json({ success: true, ...forecastData });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async getOptimizationRecommendations(req, res) {
    try {
      const optData = await resourceOptimizationService.getOptimizationRecommendations();
      return res.status(200).json({ success: true, ...optData });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async getChargebackReport(req, res) {
    try {
      const report = await costAllocationService.generateChargeback();
      return res.status(200).json({ success: true, report });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async getShowbackReport(req, res) {
    try {
      const report = await costAllocationService.generateShowback();
      return res.status(200).json({ success: true, report });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async getCostAnalytics(req, res) {
    try {
      const analytics = await costAnalyticsService.getCostAnalytics();
      return res.status(200).json({ success: true, analytics });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async getCostHealth(req, res) {
    try {
      const health = await costAnalyticsService.getCostHealth();
      return res.status(200).json({ success: true, health });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }
}

module.exports = new CostIntelligenceController();
