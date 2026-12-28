const architectureReviewService = require("../services/architectureReview.service");
const ArchitectureReport = require("../models/architectureReport.model");
const DependencyGraph = require("../models/dependencyGraph.model");
const TechnicalDebt = require("../models/technicalDebt.model");
const scalabilityAnalysisService = require("../services/scalabilityAnalysis.service");
const refactoringService = require("../services/refactoring.service");

class ArchitectureReviewController {
  async analyzeArchitecture(req, res) {
    try {
      const result = await architectureReviewService.analyzeArchitecture(req.params.repositoryId);
      return res.status(200).json({ success: true, ...result });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async generateArchitectureReport(req, res) {
    try {
      const report = await ArchitectureReport.findOne({ repository: req.params.repositoryId }).sort({ createdAt: -1 });
      return res.status(200).json({ success: true, report });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async generateDependencyMap(req, res) {
    try {
      const graph = await DependencyGraph.findOne({ repository: req.params.repositoryId }).sort({ createdAt: -1 });
      return res.status(200).json({ success: true, graph });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async analyzeTechnicalDebt(req, res) {
    try {
      const debt = await TechnicalDebt.find({ repository: req.params.repositoryId });
      return res.status(200).json({ success: true, findings: debt });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async analyzeScalability(req, res) {
    try {
      // In a real flow, this would pull from a saved DB model or run dynamically
      const scalability = await scalabilityAnalysisService.analyzeScalability(req.params.repositoryId);
      return res.status(200).json({ success: true, scalability });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async getArchitectureHealth(req, res) {
    try {
      const report = await ArchitectureReport.findOne({ repository: req.params.repositoryId }).sort({ createdAt: -1 });
      return res.status(200).json({ success: true, health: report });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async generateRefactoringPlan(req, res) {
    try {
      const debt = await TechnicalDebt.find({ repository: req.params.repositoryId });
      const plan = await refactoringService.generateRefactoringPlan(req.params.repositoryId, debt);
      return res.status(200).json({ success: true, plan });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async generateModernizationPlan(req, res) {
    try {
      const scalability = await scalabilityAnalysisService.analyzeScalability(req.params.repositoryId);
      const plan = await refactoringService.generateModernizationPlan(req.params.repositoryId, scalability);
      return res.status(200).json({ success: true, plan });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }
}

module.exports = new ArchitectureReviewController();
