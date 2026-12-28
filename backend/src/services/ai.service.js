const llmProvider = require("./ai/llmProvider.factory");
const promptBuilder = require("./ai/promptBuilder.service");
const aiSecurity = require("./ai/aiSecurity.service");
const aiParser = require("../utils/aiParser.util");
const repositoryContext = require("./ai/repositoryContext.service");
const aiCache = require("./ai/aiCache.service");
const AiUsage = require("../models/aiUsage.model");

/**
 * Central AI Gateway Service.
 * Ensures all prompts are sanitized, structured, and cleanly parsed before/after hitting the LLM.
 */
class AIService {

  /**
   * Generates a response using the new central pipeline.
   * @param {string} templateName 
   * @param {string} rawContext 
   * @param {object} options Options like custom parameters
   * @param {boolean} expectJson Whether to attempt parsing the output as JSON
   * @param {object} usageContext Context for tracking (e.g. { user: 'id', repository: 'id' })
   */
  async generate(templateName, rawContext, options = {}, expectJson = true, usageContext = {}) {
    // 1. Context Sanitization
    const safeContext = aiSecurity.sanitizeContext(rawContext);

    // 2. Check Cache
    const cachedResponse = aiCache.get(templateName, safeContext, options.params);
    if (cachedResponse) {
      console.log(`[AI Cache] HIT for ${templateName}`);
      return expectJson ? aiParser.parseJSON(cachedResponse) : cachedResponse;
    }

    // 3. Prompt Building
    const prompt = promptBuilder.buildPrompt(templateName, safeContext, options.params);

    // 4. Fallback Chain: LLM -> Retry -> Mock -> Error
    let responseText = null;
    let retries = 1;
    let tokensPrompt = 0;
    let tokensResponse = 0;
    
    while (retries >= 0) {
      try {
        const result = await llmProvider.generateWithMetadata(prompt);
        responseText = result.text;
        
        if (result.usageMetadata) {
            tokensPrompt = result.usageMetadata.promptTokenCount || 0;
            tokensResponse = result.usageMetadata.candidatesTokenCount || 0;
        } else {
            // Rough estimation if missing
            tokensPrompt = Math.ceil(prompt.length / 4);
            tokensResponse = Math.ceil(responseText.length / 4);
        }
        break;
      } catch (err) {
        console.warn(`LLM Provider failed. Retries left: ${retries}`, err.message);
        retries--;
        if (retries < 0) {
          console.error("AI Generation permanently failed:", err);
          throw new Error(`AI Service temporarily unavailable: ${err.message}`);
        }
      }
    }

    // 5. Save Usage Tracking Asynchronously
    this._trackUsage(templateName, tokensPrompt, tokensResponse, usageContext).catch(e => console.error("Usage tracking failed", e));

    // 6. Set Cache
    aiCache.set(templateName, safeContext, options.params, responseText);

    // 7. Parsing
    if (expectJson && responseText) {
      const parsed = aiParser.parseJSON(responseText);
      if (parsed) return parsed;
      throw new Error("Failed to parse JSON from AI response.");
    }

    return responseText;
  }

  async _trackUsage(feature, tokensPrompt, tokensResponse, usageContext) {
      if (!usageContext.user && !usageContext.repository) return; // Skip if no context

      try {
          await AiUsage.create({
              user: usageContext.user,
              repository: usageContext.repository,
              feature,
              tokensPrompt,
              tokensResponse,
              totalTokens: tokensPrompt + tokensResponse,
              model: process.env.LLM_PROVIDER || 'gemini'
          });
      } catch (err) {
          console.error("Failed to save AI usage metric", err);
      }
  }

  /**
   * Generates a streaming response using SSE.
   * Only applicable for non-JSON, Markdown responses (like Copilot Chat).
   */
  async generateStream(templateName, rawContext, options = {}, usageContext = {}, res) {
    // 1. Context Sanitization
    const safeContext = aiSecurity.sanitizeContext(rawContext);

    // 2. Prompt Building
    const prompt = promptBuilder.buildPrompt(templateName, safeContext, options.params);

    try {
      const responseStream = await llmProvider.generateStream(prompt);
      let fullResponse = "";
      
      for await (const chunk of responseStream) {
        const text = typeof chunk.text === 'function' ? chunk.text() : chunk.text;
        fullResponse += text;
        
        // SSE format: data: <content>\n\n
        // Need to stringify the chunk so newlines in markdown don't break SSE framing
        res.write(`data: ${JSON.stringify({ text })}\n\n`);
      }
      
      res.write('data: [DONE]\n\n');
      res.end();

      // Estimate usage (streams often don't provide precise usage easily)
      const tokensPrompt = Math.ceil(prompt.length / 4);
      const tokensResponse = Math.ceil(fullResponse.length / 4);
      this._trackUsage(templateName, tokensPrompt, tokensResponse, usageContext).catch(e => console.error(e));
      
      // Save to cache? Streams are trickier to cache perfectly unless we cache the fully assembled string
      aiCache.set(templateName, safeContext, options.params, fullResponse);

      return fullResponse;
    } catch (err) {
      console.error("Streaming failed:", err);
      res.write(`data: ${JSON.stringify({ error: "Streaming failed." })}\n\n`);
      res.end();
      throw err;
    }
  }

  /**
   * Helper to fetch rich context for a repo and generate AI response.
   */
  async analyzeRepository(repositoryId, templateName, specificFiles = null, userId = null) {
    const context = await repositoryContext.buildContext(repositoryId, specificFiles);
    return this.generate(templateName, context, {}, true, { repository: repositoryId, user: userId });
  }

  // Legacy method signature maintained for backwards compatibility with parts of the app we haven't updated yet.
  async generateAIResponse(prompt) {
    // We treat legacy calls as generic untemplated requests that just need generating
    return this.generate("legacy", prompt, {}, false);
  }


}

module.exports = new AIService();
