const { GoogleGenAI } = require("@google/genai");

/**
 * Abstracts the underlying LLM Provider (e.g. Gemini, OpenAI, Claude).
 * This makes swapping models or providers a one-line config change in the future.
 */
class LLMProviderFactory {
  constructor() {
    this.provider = process.env.LLM_PROVIDER || "gemini";
    this.geminiClient = null;

    if (this.provider === "gemini" && process.env.GEMINI_API_KEY) {
      this.geminiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    }
  }

  async generate(prompt) {
    const result = await this.generateWithMetadata(prompt);
    return result.text;
  }

  async generateWithMetadata(prompt) {
    if (this.provider === "gemini") {
      if (!this.geminiClient) {
        throw new Error("GEMINI_API_KEY not configured for LLM Provider");
      }
      const response = await this.geminiClient.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
      });
      return {
        text: response.text,
        usageMetadata: response.usageMetadata
      };
    }
    
    throw new Error(`Unsupported LLM Provider: ${this.provider}`);
  }

  async generateStream(prompt) {
    if (this.provider === "gemini") {
      if (!this.geminiClient) {
        throw new Error("GEMINI_API_KEY not configured for LLM Provider");
      }
      const responseStream = await this.geminiClient.models.generateContentStream({
        model: 'gemini-2.5-flash',
        contents: prompt
      });
      return responseStream; // Returns an AsyncGenerator
    }
    
    throw new Error(`Unsupported LLM Provider for streaming: ${this.provider}`);
  }
}

module.exports = new LLMProviderFactory();
