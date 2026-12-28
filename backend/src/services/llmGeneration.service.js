const aiService = require("./ai.service");

class LLMGenerationService {
  async generateCode(prompt, context = {}) {
    try {
      // Delegate to the central AI Gateway
      // We pass expectJson = false because we expect a raw markdown string (the code)
      const response = await aiService.generate(
        "codeGeneration",
        typeof context === "string" ? context : JSON.stringify(context),
        { params: { prompt } },
        false
      );

      // Try to strip markdown wrapper if it exists so we just return code
      let code = response;
      if (code.includes('```')) {
        const parts = code.split('```');
        // If it has a language specifier like ```javascript\n, strip it
        if (parts.length >= 3) {
           code = parts[1].replace(/^[a-z]+\n/, '');
        }
      }
      return code.trim();
    } catch (e) {
      console.error("Code generation failed:", e);
      return "// Generation Failed";
    }
  }
}

module.exports = new LLMGenerationService();
