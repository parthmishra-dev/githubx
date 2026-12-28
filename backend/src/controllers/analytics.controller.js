const analyticsService = require("../services/analytics.service");
const monitoringService = require("../services/monitoring.service");
const insightsService = require("../services/insights.service");

class AnalyticsController {
  async getRepositoryAnalytics(req, res) {
    try {
      const { repositoryId } = req.params;
      const analytics = await analyticsService.generateRepositoryAnalytics(repositoryId);
      return res.status(200).json({ success: true, analytics });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async getContributorAnalytics(req, res) {
    try {
      const { repositoryId } = req.params;
      const analytics = await analyticsService.generateRepositoryAnalytics(repositoryId);
      return res.status(200).json({ success: true, contributors: analytics.contributors });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async getWorkflowAnalytics(req, res) {
    try {
      const { repositoryId } = req.params;
      const analytics = await analyticsService.generateRepositoryAnalytics(repositoryId);
      
      // Calculate a quick success rate
      let successRate = 0;
      const { totalRuns, successfulRuns } = analytics.workflowMetrics;
      if (totalRuns > 0) {
        successRate = Math.round((successfulRuns / totalRuns) * 100);
      }

      return res.status(200).json({ 
        success: true, 
        workflowMetrics: analytics.workflowMetrics,
        successRate 
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async getSystemMonitoring(req, res) {
    try {
      const metrics = await monitoringService.getSystemMonitoring();
      return res.status(200).json({ success: true, metrics });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async getAIInsights(req, res) {
    try {
      const { repositoryId } = req.params;
      const insights = await insightsService.generateAIInsights(repositoryId);
      return res.status(200).json({ success: true, insights });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }
}

module.exports = new AnalyticsController();
