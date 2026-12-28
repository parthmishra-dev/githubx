const CommandCenterEvent = require("../models/commandCenterEvent.model");

class CorrelationEngineService {
  async getCorrelations() {
    return [
      {
        correlationId: "COR-001",
        description: "Recent deployment to 'api-gateway' correlated with 15% increase in compute costs.",
        confidence: "HIGH",
        relatedEvents: ["DEPLOY_789", "COST_SPIKE_44"]
      },
      {
        correlationId: "COR-002",
        description: "Active incident IN-223 correlated with infrastructure scaling event in US-EAST-1.",
        confidence: "MEDIUM",
        relatedEvents: ["INC_223", "SCALE_EVT_11"]
      }
    ];
  }
}

module.exports = new CorrelationEngineService();
