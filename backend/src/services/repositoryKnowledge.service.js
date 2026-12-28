const RepositoryKnowledge = require("../models/repositoryKnowledge.model");
const contextBuilderService = require("./contextBuilder.service");
const aiPromptService = require("./aiPrompt.service");
const llmService = require("./llm.service");
const realtimeService = require("./realtime.service");

class RepositoryKnowledgeService {
  async getRepositoryKnowledge(repositoryId) {
    let knowledge = await RepositoryKnowledge.findOne({ repository: repositoryId });
    if (!knowledge) {
      knowledge = await this.createKnowledgeBase(repositoryId);
    }
    return knowledge;
  }

  async createKnowledgeBase(repositoryId) {
    const context = await contextBuilderService.buildContext(repositoryId);
    
    // Generate AI Summary & Architecture in background for initial creation
    const summaryPrompt = aiPromptService.buildRepositorySummaryPrompt(context);
    const summary = await llmService.generateResponse(summaryPrompt, { repoName: "Repository" });
    
    const archPrompt = aiPromptService.buildArchitecturePrompt(context);
    const architecture = await llmService.generateResponse(archPrompt, { repoName: "Repository" });
    
    // Tech Stack and Important Files would ideally come from the LLM or separate regex passes. 
    // Here we use mock extraction for now.
    const techStack = ["Node.js", "Express", "MongoDB", "Mongoose", "Socket.IO"];
    const importantFiles = ["server.js", "src/routes/index.routes.js"];

    const knowledge = await RepositoryKnowledge.create({
      repository: repositoryId,
      summary,
      architecture,
      techStack,
      importantFiles,
      indexedFiles: 100, // mock count
    });

    realtimeService.io?.to(`repository:${repositoryId}`).emit("ai:knowledge-updated", knowledge);
    return knowledge;
  }

  async refreshRepositoryKnowledge(repositoryId) {
    realtimeService.io?.to(`repository:${repositoryId}`).emit("ai:analysis-started", { status: "indexing" });
    
    const context = await contextBuilderService.buildContext(repositoryId);
    
    const summaryPrompt = aiPromptService.buildRepositorySummaryPrompt(context);
    const summary = await llmService.generateResponse(summaryPrompt, { repoName: "Repository" });
    
    const archPrompt = aiPromptService.buildArchitecturePrompt(context);
    const architecture = await llmService.generateResponse(archPrompt, { repoName: "Repository" });

    const knowledge = await RepositoryKnowledge.findOneAndUpdate(
      { repository: repositoryId },
      { 
        summary, 
        architecture, 
        lastIndexedAt: new Date() 
      },
      { new: true, upsert: true }
    );

    realtimeService.io?.to(`repository:${repositoryId}`).emit("ai:analysis-completed", { status: "success" });
    realtimeService.io?.to(`repository:${repositoryId}`).emit("ai:knowledge-updated", knowledge);
    
    return knowledge;
  }
}

module.exports = new RepositoryKnowledgeService();
