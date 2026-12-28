const knowledgeGraphService = require("../services/knowledgeGraph.service");
const semanticSearchService = require("../services/semanticSearch.service");
const contextReasoningService = require("../services/contextReasoning.service");
const knowledgeAnalyticsService = require("../services/knowledgeAnalytics.service");

class KnowledgeGraphController {
  async buildKnowledgeGraph(req, res) {
    try {
      const graph = await knowledgeGraphService.buildGraph(req.params.repositoryId);
      return res.status(200).json({ success: true, graph });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async queryKnowledgeGraph(req, res) {
    try {
      // Stub for raw graph querying
      return res.status(200).json({ success: true, message: "Raw Graph query endpoint active." });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async semanticSearch(req, res) {
    try {
      const query = req.query.q || "authentication";
      const results = await semanticSearchService.semanticSearch(query);
      return res.status(200).json({ success: true, results });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async generateKnowledgeReport(req, res) {
    try {
      const report = await knowledgeGraphService.generateKnowledgeReport(req.params.repositoryId);
      return res.status(200).json({ success: true, report });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async analyzeRelationships(req, res) {
    try {
      return res.status(200).json({ success: true, message: "Relationship analyzer endpoint active." });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async analyzeOwnership(req, res) {
    try {
      return res.status(200).json({ success: true, message: "Ownership intelligence endpoint active." });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async answerQuestion(req, res) {
    try {
      const { question } = req.body;
      if (!question) {
        return res.status(400).json({ success: false, message: "Question is required in body." });
      }
      
      const answer = await contextReasoningService.answerQuestion(req.params.repositoryId, question);
      return res.status(200).json({ success: true, answer });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async getKnowledgeHealth(req, res) {
    try {
      const health = await knowledgeAnalyticsService.calculateHealth(req.params.repositoryId);
      return res.status(200).json({ success: true, health });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }
}

module.exports = new KnowledgeGraphController();
