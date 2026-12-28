const ChargebackReport = require("../models/chargebackReport.model");
const realtimeService = require("./realtime.service");

class CostAllocationService {
  async generateChargeback() {
    // Stub: Simulating slicing total bill into team-specific quotas
    const report = await ChargebackReport.create({
      scope: "TEAM",
      scopeId: "Team-Backend-Core",
      period: "Q3-2026",
      cost: 4500.00,
      allocationDetails: {
        Compute: 3000,
        Database: 1000,
        Network: 500
      }
    });

    realtimeService.io?.emit("chargeback-generated", { reportId: report._id });
    return report;
  }

  async generateShowback() {
    return {
      period: "Q3-2026",
      totalCost: 14500,
      teams: [
        { team: "Frontend", cost: 2000 },
        { team: "Backend", cost: 8000 },
        { team: "DataScience", cost: 4500 }
      ]
    };
  }
}

module.exports = new CostAllocationService();
