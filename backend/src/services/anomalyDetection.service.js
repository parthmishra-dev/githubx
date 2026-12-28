const llmService = require("./llm.service");

class AnomalyDetectionService {
  async detectAnomalies(serviceId) {
    // 1. Simulate pulling bad metrics (e.g. 500 errors spiking)
    const mockTelemetry = {
      errorRate: "15%",
      p99Latency: "2500ms",
      databaseConnections: "Maxed out",
      recentLogs: ["FATAL: Connection pool exhausted", "ERROR: Request timeout"]
    };

    // 2. Pass to LLM for Root Cause Analysis (AIOps)
    const rcaReport = await llmService.generateResponse(
      `Analyze the following telemetry for service ${serviceId} and provide a Root Cause Analysis and mitigation steps: ${JSON.stringify(mockTelemetry)}`,
      { repoName: "ObservabilityAgent" }
    );

    return {
      service: serviceId,
      anomalyDetected: true,
      rootCauseAnalysis: rcaReport
    };
  }
}

module.exports = new AnomalyDetectionService();
