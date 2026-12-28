const deploymentService = require("../services/deployment.service");
const releaseManagementService = require("../services/releaseManagement.service");
const deploymentHealthService = require("../services/deploymentHealth.service");

class DeploymentController {
  async createDeployment(req, res) {
    try {
      const { branch = "main", commit, environmentId } = req.body;
      if (!commit) {
        return res.status(400).json({ success: false, message: "commit is required." });
      }
      
      const deployment = await deploymentService.createDeployment(req.params.repositoryId, branch, commit, environmentId);
      return res.status(201).json({ success: true, deployment });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async getDeployment(req, res) {
    try {
      const deployment = await deploymentService.getDeployment(req.params.deploymentId);
      return res.status(200).json({ success: true, deployment });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async rollbackDeployment(req, res) {
    try {
      const deployment = await deploymentService.rollbackDeployment(req.params.deploymentId);
      return res.status(200).json({ success: true, deployment });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async getDeploymentHistory(req, res) {
    try {
      const deployments = await deploymentService.getDeploymentHistory(req.params.repositoryId);
      return res.status(200).json({ success: true, deployments });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async getBuildLogs(req, res) {
    try {
      const logs = await deploymentService.getBuildLogs(req.params.deploymentId);
      return res.status(200).json({ success: true, logs });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async getDeploymentHealth(req, res) {
    try {
      const health = await deploymentHealthService.generateHealthReport(req.params.deploymentId);
      return res.status(200).json({ success: true, health });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async createRelease(req, res) {
    try {
      const { deploymentId, version } = req.body;
      if (!deploymentId || !version) {
        return res.status(400).json({ success: false, message: "deploymentId and version are required." });
      }
      const release = await releaseManagementService.createRelease(req.params.repositoryId, deploymentId, version);
      return res.status(201).json({ success: true, release });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }
}

module.exports = new DeploymentController();
