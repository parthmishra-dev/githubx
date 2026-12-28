const Postmortem = require("../models/postmortem.model");
const llmService = require("./llm.service");
const Incident = require("../models/incident.model");
const realtimeService = require("./realtime.service");

class PostmortemService {
  async generatePostmortem(incidentId) {
    const incident = await Incident.findById(incidentId);
    if (!incident) throw new Error("Incident not found");

    // 1. AIOps Generates Postmortem
    const prompt = `Write a blameless postmortem for the following resolved incident:\nTitle: ${incident.title}\nDescription: ${incident.description}\nSeverity: ${incident.severity}\nPlease output a JSON string with keys: summary, rootCause, impact, lessonsLearned (array), actionItems (array).`;
    
    // Using simple mock string generation instead of parsing JSON logic for the LLM stub
    const aiReportStr = await llmService.generateResponse(prompt, { repoName: "PostmortemAgent" });

    // 2. Save Postmortem
    const postmortem = await Postmortem.create({
      incident: incidentId,
      summary: "AI Generated Summary: " + incident.title,
      rootCause: "AI Root Cause Analysis based on logs",
      impact: "Affected " + incident.affectedServices.join(", "),
      lessonsLearned: ["Improve monitoring", "Add database connection pool limits"],
      actionItems: ["Deploy hotfix to DB service", "Update runbook"]
    });

    realtimeService.io?.emit("postmortem-generated", { incidentId, postmortemId: postmortem._id });

    return postmortem;
  }
}

module.exports = new PostmortemService();
