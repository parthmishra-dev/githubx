const bugDetectionService = require("../services/bugDetection.service");
const CodeIssue = require("../models/codeIssue.model");
const RepositoryHealth = require("../models/repositoryHealth.model");
const fixSuggestionService = require("../services/fixSuggestion.service");

class BugDetectionController {
  async scanRepository(req, res) {
    try {
      const result = await bugDetectionService.scanRepository(req.params.repositoryId);
      return res.status(200).json({ success: true, ...result });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async getSecurityReport(req, res) {
    try {
      const issues = await CodeIssue.find({ repository: req.params.repositoryId, category: "security" });
      return res.status(200).json({ success: true, issues });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async getPerformanceReport(req, res) {
    try {
      const issues = await CodeIssue.find({ repository: req.params.repositoryId, category: "performance" });
      return res.status(200).json({ success: true, issues });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }
  
  async getDeadCodeReport(req, res) {
    try {
      const issues = await CodeIssue.find({ repository: req.params.repositoryId, category: "dead-code" });
      return res.status(200).json({ success: true, issues });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async getArchitectureReport(req, res) {
    try {
      const issues = await CodeIssue.find({ repository: req.params.repositoryId, category: "maintainability" });
      return res.status(200).json({ success: true, issues });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async getHealthReport(req, res) {
    try {
      const health = await RepositoryHealth.findOne({ repository: req.params.repositoryId }).sort({ createdAt: -1 });
      return res.status(200).json({ success: true, health });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async generateFix(req, res) {
    try {
      const issue = await fixSuggestionService.generateFix(req.params.issueId);
      return res.status(200).json({ success: true, issue });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }
}

module.exports = new BugDetectionController();
