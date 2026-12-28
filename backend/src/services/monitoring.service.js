const Workflow = require("../models/workflow.model");
const PullRequest = require("../models/pullRequest.model");
const User = require("../models/user.model");
const realtimeService = require("./realtime.service");

class MonitoringService {
  async getSystemMonitoring() {
    // In a real distributed system, these might hit Redis or Prometheus.
    // For this mock, we hit MongoDB directly.
    const activeUsers = await User.countDocuments();
    const runningWorkflows = await Workflow.countDocuments({ status: "running" });
    const openPullRequests = await PullRequest.countDocuments({ status: "open" });
    const workflowFailures = await Workflow.countDocuments({ status: "failed" });

    return {
      activeUsers,
      runningWorkflows,
      openPullRequests,
      workflowFailures
    };
  }

  // Hooked via sockets or timed loops in a real setup
  async emitRealtimeSystemMetrics() {
    const metrics = await this.getSystemMonitoring();
    realtimeService.io?.emit("monitoring:changed", metrics);
  }
}

module.exports = new MonitoringService();
