const ServiceStatus = require("../models/serviceStatus.model");

class StatusPageService {
  async getServiceStatus() {
    // Stub: returns simulated service health states
    return [
      { service: "API Gateway", status: "OPERATIONAL" },
      { service: "Database Cluster", status: "DEGRADED" },
      { service: "Web Frontend", status: "OPERATIONAL" }
    ];
  }
}

module.exports = new StatusPageService();
