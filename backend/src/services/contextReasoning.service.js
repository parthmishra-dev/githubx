const KnowledgeRelationship = require("../models/knowledgeRelationship.model");
const llmService = require("./llm.service");

class ContextReasoningService {
  async answerQuestion(repositoryId, question) {
    // 1. Fetch raw graph connections for context
    const edges = await KnowledgeRelationship.find({ "metadata.testScope": repositoryId })
      .populate("sourceNode")
      .populate("targetNode");
      
    // 2. Build contextual prompt for the LLM
    const contextStr = edges.map(e => 
      `${e.sourceNode.name} (${e.sourceNode.entityType}) --[${e.relationshipType}]--> ${e.targetNode.name} (${e.targetNode.entityType})`
    ).join("\n");

    const prompt = `You are a structural Engineering AI. Answer the user's question using ONLY the provided Knowledge Graph context.\n\nContext Graph:\n${contextStr}\n\nQuestion: ${question}`;
    
    const answer = await llmService.generateResponse(prompt, { repoName: "ContextReasoning" });
    
    return answer;
  }
}

module.exports = new ContextReasoningService();
