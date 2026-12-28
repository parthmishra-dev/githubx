const environmentService = require("../services/environment.service");

class EnvironmentController {
  async createEnvironment(req, res) {
    try {
      const { name } = req.body;
      if (!name) return res.status(400).json({ success: false, message: "name is required." });

      const environment = await environmentService.createEnvironment(req.params.repositoryId, name);
      return res.status(201).json({ success: true, environment });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async manageVariables(req, res) {
    try {
      const { variables } = req.body;
      if (!Array.isArray(variables)) {
        return res.status(400).json({ success: false, message: "variables must be an array." });
      }

      const environment = await environmentService.manageVariables(req.params.environmentId, variables);
      return res.status(200).json({ success: true, environment });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async updateEnvironment(req, res) {
    return res.status(200).json({ success: true, message: "Env updated (stub)." });
  }

  async deleteEnvironment(req, res) {
    return res.status(200).json({ success: true, message: "Env deleted (stub)." });
  }

  async manageDomains(req, res) {
    return res.status(200).json({ success: true, message: "Domains managed (stub)." });
  }
}

module.exports = new EnvironmentController();
