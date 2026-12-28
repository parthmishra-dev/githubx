const sprintPlanningService = require("../services/sprintPlanning.service");
const capacityPlanningService = require("../services/capacityPlanning.service");
const forecastingService = require("../services/forecasting.service");
const riskAnalysisService = require("../services/riskAnalysis.service");
const roadmapService = require("../services/roadmap.service");
const retrospectiveService = require("../services/retrospective.service");

class SprintPlannerController {
  async generateSprintPlan(req, res) {
    try {
      const plan = await sprintPlanningService.generateSprintPlan(req.params.projectId);
      return res.status(200).json({ success: true, ...plan });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async generateRoadmap(req, res) {
    try {
      const roadmap = await roadmapService.generateRoadmap(req.params.projectId);
      return res.status(200).json({ success: true, roadmap });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async analyzeCapacity(req, res) {
    try {
      const capacity = await capacityPlanningService.analyzeCapacity(req.params.projectId);
      return res.status(200).json({ success: true, capacity });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async forecastProject(req, res) {
    try {
      // Mock velocity data retrieval
      const forecast = await forecastingService.forecastProjectCompletion(req.params.projectId, { averageVelocity: 42, confidence: 85 });
      return res.status(200).json({ success: true, forecast });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async forecastSprint(req, res) {
    try {
      return res.status(200).json({ success: true, message: "Sprint forecast endpoint active." });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async analyzeRisks(req, res) {
    try {
      const risks = await riskAnalysisService.detectRisks(req.params.projectId);
      return res.status(200).json({ success: true, risks });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async optimizeSprint(req, res) {
    try {
      const optimization = await sprintPlanningService.optimizeSprint(req.params.sprintId);
      return res.status(200).json({ success: true, optimization });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async generateRetrospective(req, res) {
    try {
      const retro = await retrospectiveService.generateRetrospective(req.params.sprintId);
      return res.status(200).json({ success: true, retro });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async getPlanningHealth(req, res) {
    try {
      return res.status(200).json({ success: true, healthScore: 92, status: "Healthy" });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }
}

module.exports = new SprintPlannerController();
