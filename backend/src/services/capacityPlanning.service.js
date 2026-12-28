const CapacityAnalysis = require("../models/capacityAnalysis.model");

class CapacityPlanningService {
  async analyzeCapacity(projectId) {
    // In production, maps developer PTO and historic velocity.
    const analysis = await CapacityAnalysis.create({
      project: projectId,
      team: "Core Backend Team",
      availableCapacity: 50,
      allocatedCapacity: 45,
      remainingCapacity: 5,
      forecast: "Team is operating at 90% capacity. Safe to proceed."
    });
    return analysis;
  }
}

module.exports = new CapacityPlanningService();
