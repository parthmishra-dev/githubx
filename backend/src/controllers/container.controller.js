const containerService = require("../services/container.service");

class ContainerController {
  async buildContainer(req, res) {
    try {
      const container = await containerService.buildContainer(req.params.repositoryId);
      return res.status(201).json({ success: true, container });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async deployContainer(req, res) {
    try {
      const container = await containerService.deployContainer(req.params.containerId);
      return res.status(200).json({ success: true, container });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async getContainer(req, res) {
    return res.status(200).json({ success: true, message: "Container fetched (stub)" });
  }

  async deleteContainer(req, res) {
    return res.status(200).json({ success: true, message: "Container deleted (stub)" });
  }

  async getContainerLogs(req, res) {
    return res.status(200).json({ success: true, message: "Logs fetched (stub)" });
  }
}

module.exports = new ContainerController();
