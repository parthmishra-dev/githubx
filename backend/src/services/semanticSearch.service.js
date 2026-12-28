const KnowledgeNode = require("../models/knowledgeNode.model");
const llmService = require("./llm.service");

class SemanticSearchService {
  async semanticSearch(query) {
    // 1. In a prod environment, this would hit a Vector Database or use Atlas Vector Search.
    // 2. Here, we'll use a basic regex text search as a fallback simulator.
    
    // Simulate finding a matching node
    const results = await KnowledgeNode.find({ name: { $regex: "Auth", $options: "i" } }).limit(5);
    
    // Use LLM to format the response
    const formatted = await llmService.generateResponse(
      `Format these search results into a clean semantic answer: ${JSON.stringify(results)}. Query was: ${query}`,
      { repoName: "SearchContext" }
    );
    
    return { results, formatted };
  }
}

module.exports = new SemanticSearchService();
