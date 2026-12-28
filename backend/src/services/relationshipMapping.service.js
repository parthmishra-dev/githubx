const KnowledgeRelationship = require("../models/knowledgeRelationship.model");

class RelationshipMappingService {
  async mapRelationships(nodes, repositoryId) {
    // Clean old edges for this test scope
    await KnowledgeRelationship.deleteMany({ metadata: { testScope: repositoryId } });

    const repoNode = nodes.find(n => n.entityType === "Repository");
    const userNode = nodes.find(n => n.entityType === "User");
    const serviceNode = nodes.find(n => n.entityType === "Service");

    const edges = [];

    if (userNode && repoNode) {
      edges.push(await KnowledgeRelationship.create({
        sourceNode: userNode._id,
        targetNode: repoNode._id,
        relationshipType: "OWNS",
        metadata: { confidence: 1.0, testScope: repositoryId }
      }));
    }

    if (serviceNode && repoNode) {
      edges.push(await KnowledgeRelationship.create({
        sourceNode: serviceNode._id,
        targetNode: repoNode._id,
        relationshipType: "PART_OF",
        metadata: { confidence: 1.0, testScope: repositoryId }
      }));
    }

    return edges;
  }
}

module.exports = new RelationshipMappingService();
