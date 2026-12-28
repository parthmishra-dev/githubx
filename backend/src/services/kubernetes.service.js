const KubernetesDeployment = require("../models/kubernetesDeployment.model");
const realtimeService = require("./realtime.service");

class KubernetesService {
  async createDeployment(clusterId, deploymentName, replicas = 1) {
    const deployment = await KubernetesDeployment.create({
      cluster: clusterId,
      deploymentName,
      replicas,
      status: "CREATING"
    });

    realtimeService.io?.emit("deployment-created", { deploymentId: deployment._id });

    // Mock successful scheduling
    deployment.status = "RUNNING";
    await deployment.save();

    return deployment;
  }
}

module.exports = new KubernetesService();
