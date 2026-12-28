const Cluster = require("../models/cluster.model");

class ClusterManagementService {
  async getClusterHealth(clusterId) {
    const cluster = await Cluster.findById(clusterId).populate("nodes");
    if (!cluster) throw new Error("Cluster not found");

    return {
      clusterId,
      status: cluster.status,
      healthScore: cluster.healthScore,
      nodesActive: cluster.nodes.length,
      metrics: { cpuUtilization: "45%", memoryUtilization: "60%" }
    };
  }
}

module.exports = new ClusterManagementService();
