const llmService = require("./llm.service");
const Incident = require("../models/incident.model");

class RootCauseAnalysisService {
  async identifyRootCause(incidentId) {
    const incident = await Incident.findById(incidentId);
    if (!incident) throw new Error("Incident not found");

    const analysis = await llmService.generateResponse(
      `Investigate the following incident and suggest root causes: ${incident.title} - ${incident.description}`,
      { repoName: "SRE-Agent" }
    );

    return analysis;
  }
}

module.exports = new RootCauseAnalysisService();
