const Incident = require("../models/incident.model");
const realtimeService = require("./realtime.service");
const escalationService = require("./escalation.service");

class IncidentService {
  async createIncident(title, description, severity, affectedServices) {
    const incident = await Incident.create({
      title,
      description,
      severity,
      affectedServices,
      timeline: [{ message: "Incident created." }]
    });

    realtimeService.io?.emit("incident-created", { incidentId: incident._id });

    // Trigger escalation policy (mock)
    await escalationService.executeEscalation(incident._id, severity);

    return incident;
  }

  async getIncident(incidentId) {
    const incident = await Incident.findById(incidentId);
    if (!incident) throw new Error("Incident not found");
    return incident;
  }

  async updateIncident(incidentId, updateData) {
    const incident = await Incident.findByIdAndUpdate(incidentId, updateData, { new: true });
    realtimeService.io?.emit("incident-updated", { incidentId: incident._id, updateData });
    return incident;
  }

  async resolveIncident(incidentId) {
    const incident = await Incident.findById(incidentId);
    if (!incident) throw new Error("Incident not found");

    incident.status = "RESOLVED";
    incident.resolvedAt = Date.now();
    incident.timeline.push({ message: "Incident resolved." });
    await incident.save();

    realtimeService.io?.emit("incident-resolved", { incidentId: incident._id });

    return incident;
  }
}

module.exports = new IncidentService();
