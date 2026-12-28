const aiService = require("./ai.service");

class LLMService {
  constructor() {
    this.RATE_LIMIT = 60; // requests per minute
    this.TOKEN_LIMIT = 8192; // Max context window token estimation threshold
  }

  async generateResponse(prompt, context = {}) {
    try {
      // 1. Token Size Check (Rough estimation: 1 token = ~4 chars)
      const estimatedTokens = (prompt.length + JSON.stringify(context).length) / 4;
      if (estimatedTokens > this.TOKEN_LIMIT) {
        console.warn(`[LLM Service] Payload too large (${estimatedTokens} tokens). Truncating context.`);
        context = { warning: "Context truncated due to token limits" };
      }

      // 2. Format request
      const fullPrompt = `Context:\n${JSON.stringify(context, null, 2)}\n\nUser Prompt:\n${prompt}`;
      
      // 3. Delegate to central AI gateway for parsing, sanitization, and fallback mock
      const response = await aiService.generate("explainFile", fullPrompt, {}, false);
      
      return response;

    } catch (error) {
      console.error("[LLM Service] Critical Failure:", error.message);
      throw error;
    }
  }


}

module.exports = new LLMService();
