const DependencyGraph = require("../models/dependencyGraph.model");

class DependencyGraphService {
  async buildDependencyGraph(repositoryId) {
    // In a real application, this uses AST parsers to map imports and exports.
    // For this module, we return a representative graph indicating monolithic tendencies.
    const nodes = [
      { id: "UserRoute", label: "User Routes", type: "route" },
      { id: "UserController", label: "User Controller", type: "controller" },
      { id: "UserService", label: "User Service", type: "service" },
      { id: "SharedUtils", label: "Shared Utilities", type: "utility" },
      { id: "AuthMiddleware", label: "Auth Middleware", type: "middleware" },
    ];

    const edges = [
      { source: "UserRoute", target: "AuthMiddleware", relationship: "uses" },
      { source: "UserRoute", target: "UserController", relationship: "calls" },
      { source: "UserController", target: "UserService", relationship: "calls" },
      { source: "UserService", target: "SharedUtils", relationship: "imports" },
      { source: "SharedUtils", target: "UserController", relationship: "imports_circular" }, // Artificial circular dependency
    ];

    const graph = await DependencyGraph.create({
      repository: repositoryId,
      nodes,
      edges,
      graphMetadata: {
        totalNodes: nodes.length,
        totalEdges: edges.length,
      }
    });

    return graph;
  }
}

module.exports = new DependencyGraphService();
