const KnowledgeReport = require("../models/knowledgeReport.model");
const realtimeService = require("./realtime.service");
const entityExtractionService = require("./entityExtraction.service");
const relationshipMappingService = require("./relationshipMapping.service");
const knowledgeAnalyticsService = require("./knowledgeAnalytics.service");
const knowledgeRecommendationService = require("./knowledgeRecommendation.service");

class KnowledgeGraphService {
  async buildGraph(repositoryId) {
    // 1. Extract Entities
    const nodes = await entityExtractionService.extractEntities(repositoryId);
    
    // 2. Build Relational Edges
    const edges = await relationshipMappingService.mapRelationships(nodes, repositoryId);
    
    realtimeService.io?.emit("knowledge-graph-built", { repositoryId, nodeCount: nodes.length, edgeCount: edges.length });
    
    return { nodes, edges };
  }

  async generateKnowledgeReport(repositoryId) {
    const health = await knowledgeAnalyticsService.calculateHealth(repositoryId);
    const recs = await knowledgeRecommendationService.generateRecommendations(repositoryId);
    
    const report = await KnowledgeReport.create({
      scope: repositoryId,
      knowledgeScore: health.knowledgeScore,
      coverageScore: health.coverageScore,
      relationshipScore: health.relationshipScore,
      summary: "Knowledge graph is robust, but ownership mapping requires attention.",
      recommendations: recs.join(" ")
    });

    realtimeService.io?.emit("knowledge-report-generated", { reportId: report._id });
    
    return report;
  }
}

module.exports = new KnowledgeGraphService();
