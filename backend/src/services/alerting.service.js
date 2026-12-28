const Alert = require("../models/alert.model");

class AlertingService {
  async triggerAlert(service, alertType, description, severity = "WARNING") {
    return await Alert.create({ service, alertType, description, severity, status: "TRIGGERED" });
  }

  async getActiveAlerts() {
    return [
      {
        _id: "alert_1",
        service: "payment-gateway",
        alertType: "High Error Rate",
        description: "Error rate exceeded 5% threshold in the last 5 minutes.",
        severity: "CRITICAL",
        status: "TRIGGERED",
        triggeredAt: new Date().toISOString()
      },
      {
        _id: "alert_2",
        service: "auth-service",
        alertType: "High CPU Usage",
        description: "CPU usage sustained over 85% for 10 minutes.",
        severity: "WARNING",
        status: "ACKNOWLEDGED",
        triggeredAt: new Date(Date.now() - 3600000).toISOString()
      },
      {
        _id: "alert_3",
        service: "repo-service",
        alertType: "Slow Query",
        description: "Database queries are taking longer than 2 seconds on average.",
        severity: "WARNING",
        status: "TRIGGERED",
        triggeredAt: new Date(Date.now() - 7200000).toISOString()
      }
    ];
  }
}

module.exports = new AlertingService();
