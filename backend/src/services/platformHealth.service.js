const PlatformHealth = require("../models/platformHealth.model");
const realtimeService = require("./realtime.service");

class PlatformHealthService {
  async getPlatformOverview() {
    let health = await PlatformHealth.findOne({ organization: "global" });
    if (!health) {
      health = await PlatformHealth.create({
        platformScore: 92,
        engineeringScore: 88,
        securityScore: 95,
        complianceScore: 88,
        financialScore: 85,
        operationalScore: 94
      });
      realtimeService.io?.emit("platform-health-updated", { score: health.platformScore });
    }
    return health;
  }
}

module.exports = new PlatformHealthService();
