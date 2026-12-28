const llmService = require("./llm.service");

class RoadmapService {
  async generateRoadmap(projectId) {
    const prompt = `Based on current velocity and active epics, generate a quarterly strategic roadmap. Group by month.`;
    const plan = await llmService.generateResponse(prompt, { repoName: "RoadmapContext" });
    return plan;
  }
}

module.exports = new RoadmapService();
