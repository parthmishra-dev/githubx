const workflowService = require("../services/workflow.service");

class WorkflowController {
  async createWorkflow(req, res) {
    try {
      const { repositoryId, yamlContent } = req.body;
      const userId = req.user.id;
      const workflow = await workflowService.createWorkflow(repositoryId, yamlContent, userId);
      return res.status(201).json({ success: true, workflow });
    } catch (error) {
      return res.status(400).json({ success: false, message: error.message });
    }
  }

  async executeWorkflow(req, res) {
    try {
      const { workflowId } = req.params;
      await workflowService.executeWorkflow(workflowId);
      return res.status(200).json({ success: true, message: "Workflow started" });
    } catch (error) {
      return res.status(400).json({ success: false, message: error.message });
    }
  }

  async cancelWorkflow(req, res) {
    try {
      const { workflowId } = req.params;
      const workflow = await workflowService.cancelWorkflow(workflowId);
      return res.status(200).json({ success: true, message: "Workflow cancelled", workflow });
    } catch (error) {
      return res.status(400).json({ success: false, message: error.message });
    }
  }

  async getWorkflowById(req, res) {
    try {
      const { workflowId } = req.params;
      const workflow = await workflowService.getWorkflowById(workflowId);
      return res.status(200).json({ success: true, workflow });
    } catch (error) {
      return res.status(404).json({ success: false, message: error.message });
    }
  }

  async getRepositoryWorkflows(req, res) {
    try {
      const { repositoryId } = req.params;
      const workflows = await workflowService.getRepositoryWorkflows(repositoryId);
      return res.status(200).json({ success: true, workflows });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }
}

module.exports = new WorkflowController();
