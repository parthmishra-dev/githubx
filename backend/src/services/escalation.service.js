const realtimeService = require("./realtime.service");

class EscalationService {
  async executeEscalation(incidentId, severity) {
    // Stub: Simulate paging an engineer via PagerDuty/Opsgenie
    console.log(`[ESCALATION] Simulating Paging On-Call engineer for Incident ${incidentId} (Severity: ${severity})`);
    realtimeService.io?.emit("incident-escalated", { incidentId, severity });
    return true;
  }
}

module.exports = new EscalationService();
