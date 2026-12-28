const LogEntry = require("../models/logEntry.model");

class LogManagementService {
  constructor() {
    this.logs = [];
    this.lastUpdate = 0;
    this.initLogs();
  }

  initLogs() {
    const levels = ["INFO", "INFO", "INFO", "WARN", "ERROR"];
    const services = ["api-gateway", "auth-service", "repo-service", "payment-gateway"];
    const now = new Date();

    for (let i = 49; i >= 0; i--) {
      const timestamp = new Date(now.getTime() - i * 60 * 1000); // 1 log per minute back
      this.logs.unshift(this.generateLog(timestamp, i, levels, services));
    }
    this.lastUpdate = now.getTime();
  }

  generateLog(timestamp, index, levels, services) {
    const level = levels[Math.floor(Math.random() * levels.length)];
    const svc = services[Math.floor(Math.random() * services.length)];
    
    let message = "";
    if (level === "INFO") message = `Request processed successfully for endpoint /api/v1/resource`;
    else if (level === "WARN") message = `High latency detected on database query (450ms)`;
    else if (level === "ERROR") message = `Connection timeout while connecting to redis cache`;

    return {
      _id: `log_${timestamp.getTime()}_${index}`,
      service: svc,
      level,
      message,
      timestamp: timestamp.toISOString(),
    };
  }

  async ingestLog(service, level, message, metadata = {}) {
    const log = await LogEntry.create({ service, level, message, metadata });
    return log;
  }

  async searchLogs(filters = {}, limit = 50) {
    const now = new Date().getTime();
    if (now - this.lastUpdate > 5000) { // Add a log every 5 seconds
      const levels = ["INFO", "INFO", "INFO", "WARN", "ERROR"];
      const services = ["api-gateway", "auth-service", "repo-service", "payment-gateway"];
      this.logs.unshift(this.generateLog(new Date(now), 0, levels, services));
      if (this.logs.length > 200) this.logs.pop();
      this.lastUpdate = now;
    }

    return this.logs.slice(0, limit);
  }
}

module.exports = new LogManagementService();
