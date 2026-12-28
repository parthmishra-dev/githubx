const Deployment = require("../models/deployment.model");
const Environment = require("../models/environment.model");
const buildService = require("./build.service");
const domainService = require("./domain.service");
const realtimeService = require("./realtime.service");
const llmService = require("./llm.service");

class DeploymentService {
  async createDeployment(repositoryId, branch, commit, environmentId) {
    let env = null;
    if (environmentId) {
      env = await Environment.findById(environmentId);
    }
    if (!env) {
      // Create a mock default environment for testing
      env = await Environment.findOne({ name: "production" });
      if (!env) {
        env = await Environment.create({ name: "production", type: "production" });
      }
      environmentId = env._id;
    }

    // 1. Initialize Deployment Record
    const deployment = await Deployment.create({
      repository: repositoryId,
      branch,
      commit,
      environment: environmentId,
      status: "QUEUED"
    });
    
    realtimeService.io?.emit("deployment-started", { deploymentId: deployment._id });

    // 2. Trigger Build
    deployment.status = "BUILDING";
    await deployment.save();
    
    const build = await buildService.runBuild(repositoryId);
    deployment.buildId = build._id;

    if (build.buildStatus === "FAILED") {
      deployment.status = "FAILED";
      await deployment.save();
      realtimeService.io?.emit("deployment-failed", { deploymentId: deployment._id });
      return deployment;
    }

    // 3. Allocate Domain & "Deploy"
    deployment.status = "DEPLOYING";
    await deployment.save();

    const deploymentUrl = domainService.generateDeploymentUrl(repositoryId, env.name);
    
    // Simulate deployment orchestration delay
    deployment.status = "RUNNING";
    deployment.deploymentUrl = deploymentUrl;
    await deployment.save();

    realtimeService.io?.emit("deployment-completed", { deploymentId: deployment._id, url: deploymentUrl });

    // 4. (Optional) Request AI Deployment Risk Analysis post-deploy
    await llmService.generateResponse(
      `Analyze deployment risk for repository ${repositoryId} deploying commit ${commit} to environment ${env.name}.`,
      { repoName: "DeploymentRiskEngine" }
    );

    return deployment;
  }

  async rollbackDeployment(deploymentId) {
    const deployment = await Deployment.findById(deploymentId);
    if (!deployment) throw new Error("Deployment not found");

    deployment.status = "ROLLED_BACK";
    await deployment.save();

    realtimeService.io?.emit("rollback-completed", { deploymentId });
    return deployment;
  }

  async getDeploymentHistory(repositoryId) {
    const deployments = await Deployment.find({ repository: repositoryId })
      .populate("environment")
      .populate("buildId")
      .sort({ createdAt: -1 });
    return deployments;
  }

  async getDeployment(deploymentId) {
    const deployment = await Deployment.findById(deploymentId)
      .populate("environment")
      .populate("buildId");
    if (!deployment) throw new Error("Deployment not found");
    return deployment;
  }

  async getBuildLogs(deploymentId) {
    const deployment = await Deployment.findById(deploymentId).populate("buildId");
    if (!deployment) throw new Error("Deployment not found");
    if (!deployment.buildId) return ["No build logs available yet."];
    return deployment.buildId.logs;
  }
}

module.exports = new DeploymentService();
