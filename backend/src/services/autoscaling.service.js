const KubernetesDeployment = require("../models/kubernetesDeployment.model");
const llmService = require("./llm.service");
const realtimeService = require("./realtime.service");

class AutoscalingService {
  async configureAutoscaling(deploymentId) {
    const deployment = await KubernetesDeployment.findById(deploymentId);
    if (!deployment) throw new Error("Deployment not found");

    // 1. Ask LLM to generate optimal HPA limits based on mock metrics
    const aiRecommendation = await llmService.generateResponse(
      `Based on 80% CPU usage spikes for Deployment ${deployment.deploymentName}, suggest a Kubernetes HorizontalPodAutoscaler min/max configuration.`,
      { repoName: "AutoscalerAgent" }
    );

    // 2. Simulate scaling
    deployment.replicas += 2;
    deployment.status = "SCALING";
    await deployment.save();

    realtimeService.io?.emit("autoscaling-triggered", { deploymentId, newReplicas: deployment.replicas });

    // Mock completion
    deployment.status = "RUNNING";
    await deployment.save();

    return { deployment, policy: aiRecommendation };
  }
}

module.exports = new AutoscalingService();
