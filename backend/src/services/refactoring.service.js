const llmService = require("./llm.service");

class RefactoringService {
  async generateRefactoringPlan(repositoryId, debtData) {
    // Generate a strategic plan via LLM mock
    const prompt = `Based on the following technical debt: ${JSON.stringify(debtData)}. Generate a step-by-step refactoring plan.`;
    const plan = await llmService.generateResponse(prompt, { repoName: "RefactoringContext" });
    return plan;
  }

  async generateModernizationPlan(repositoryId, scalabilityData) {
    const prompt = `Based on the following bottlenecks: ${JSON.stringify(scalabilityData)}. Generate an infrastructure modernization plan.`;
    const plan = await llmService.generateResponse(prompt, { repoName: "ModernizationContext" });
    return plan;
  }
}

module.exports = new RefactoringService();
