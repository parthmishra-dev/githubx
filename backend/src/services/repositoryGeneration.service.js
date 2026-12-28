const repositoryKnowledgeService = require("./repositoryKnowledge.service");

class RepositoryGenerationService {
  async suggestFileLocation(repositoryId, type, fileName) {
    const knowledge = await repositoryKnowledgeService.getRepositoryKnowledge(repositoryId);
    const arch = (knowledge.architecture || "").toLowerCase();
    
    // Naive heuristic to guess directory structure based on context
    let dir = "/src";
    if (arch.includes("app/controllers")) {
      dir = "/app";
    }

    switch (type) {
      case "controller":
      case "api":
        return `${dir}/controllers/${fileName}.js`;
      case "service":
        return `${dir}/services/${fileName}.js`;
      case "route":
        return `${dir}/routes/${fileName}.js`;
      case "schema":
        return `${dir}/models/${fileName}.js`;
      case "component":
        return `${dir}/components/${fileName}.jsx`;
      case "test":
        return `/tests/${fileName}.test.js`;
      case "workflow":
        return `/.github/workflows/${fileName}.yml`;
      case "readme":
        return `/README.md`;
      default:
        return `${dir}/${fileName}`;
    }
  }

  async applyRepositoryContext(repositoryId, prompt) {
    const knowledge = await repositoryKnowledgeService.getRepositoryKnowledge(repositoryId);
    return `You are generating code for a repository with the following context:
Tech Stack: ${(knowledge.techStack || []).join(", ")}
Architecture: ${knowledge.architecture}

${prompt}`;
  }
}

module.exports = new RepositoryGenerationService();
