const analyticsService = require("./analytics.service");
const aiService = require("./ai.service");
const { getInsightsPrompt } = require("../utils/prompts/insights.prompt");

class InsightsService {
  async generateAIInsights(repositoryId) {
    // We aggregate the data
    const analytics = await analyticsService.generateRepositoryAnalytics(repositoryId);
    
    // We construct the prompt
    const prompt = getInsightsPrompt(analytics);

    // Call Gemini
    const insightsJSON = await aiService.analyzeInsights(prompt);

    return insightsJSON; // This is a parsed JSON array from aiService
  }
}

module.exports = new InsightsService();
