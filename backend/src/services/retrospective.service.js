const llmService = require("./llm.service");

class RetrospectiveService {
  async generateRetrospective(sprintId) {
    const prompt = `Based on the recently completed sprint (Velocity: 42, Burn-down: stable, Bugs introduced: 3), generate a detailed Sprint Retrospective. Include What Went Well, What Did Not Go Well, and Action Items.`;
    const retro = await llmService.generateResponse(prompt, { repoName: "RetrospectiveContext" });
    return retro;
  }
}

module.exports = new RetrospectiveService();
