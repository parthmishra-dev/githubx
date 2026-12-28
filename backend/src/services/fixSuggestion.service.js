const CodeIssue = require("../models/codeIssue.model");
const llmService = require("./llm.service");

class FixSuggestionService {
  async generateFix(issueId) {
    const issue = await CodeIssue.findById(issueId);
    if (!issue) throw new Error("Issue not found");

    if (issue.suggestedFix) return issue; // return cached fix if exists

    // Use the Mock LLM layer from Phase 5 Module 1
    const prompt = `Generate a code fix for the following issue:\nFile: ${issue.file}\nCategory: ${issue.category}\nExplanation: ${issue.explanation}\n\nPlease provide a code snippet solving this.`;
    
    // As LLMService handles AI requests, we simulate generating the fix
    const generatedFix = await llmService.generateResponse(prompt, { repoName: "BugFixContext" });

    issue.suggestedFix = generatedFix;
    await issue.save();
    return issue;
  }
}

module.exports = new FixSuggestionService();
