const Vulnerability = require("../models/vulnerability.model");
const llmService = require("./llm.service");

class RemediationService {
  async generateFix(vulnerabilityId) {
    const vuln = await Vulnerability.findById(vulnerabilityId);
    if (!vuln) throw new Error("Vulnerability not found");

    if (vuln.recommendation && vuln.recommendation.includes("```")) {
      return vuln; // Already has code fix
    }

    // Use Mock LLM to simulate writing a patch
    const prompt = `Generate a security patch for:\nFile: ${vuln.file}\nCategory: ${vuln.category}\nRisk: ${vuln.risk}\n\nPlease provide a secure code snippet solving this.`;
    
    const generatedFix = await llmService.generateResponse(prompt, { repoName: "SecurityFixContext" });

    vuln.recommendation = `${vuln.recommendation || ''}\n\nAI Suggested Patch:\n${generatedFix}`;
    await vuln.save();
    return vuln;
  }
}

module.exports = new RemediationService();
