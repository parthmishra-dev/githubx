const KnowledgeNode = require("../models/knowledgeNode.model");

class EntityExtractionService {
  async extractEntities(repositoryId) {
    // In a real system, this would query the DB for all related Commits, Users, Issues, etc.
    // For this simulation, we'll create a few mock nodes.
    
    // Clear old test nodes to prevent DB bloat in tests
    await KnowledgeNode.deleteMany({ metadata: { testScope: repositoryId } });

    const repoNode = await KnowledgeNode.create({
      entityType: "Repository",
      entityId: repositoryId,
      name: `Repository-${repositoryId}`,
      metadata: { testScope: repositoryId }
    });

    const userNode = await KnowledgeNode.create({
      entityType: "User",
      entityId: `USER-${Date.now()}`,
      name: "Lead Engineer",
      metadata: { role: "admin", testScope: repositoryId }
    });

    const serviceNode = await KnowledgeNode.create({
      entityType: "Service",
      entityId: `SVC-${Date.now()}`,
      name: "AuthenticationService",
      metadata: { language: "Node.js", testScope: repositoryId }
    });

    return [repoNode, userNode, serviceNode];
  }
}

module.exports = new EntityExtractionService();
