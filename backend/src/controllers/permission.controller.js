const rbacService = require("../services/rbac.service");

class PermissionController {
  async assignPermission(req, res) {
    try {
      const { repositoryId, userId, teamId, permissions, branchPolicies } = req.body;
      const permissionDoc = await rbacService.assignPermission(
        { repositoryId, userId, teamId, permissions, branchPolicies },
        req.user.id
      );
      return res.status(201).json({ success: true, message: "Permission assigned", data: permissionDoc });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async revokePermission(req, res) {
    try {
      await rbacService.revokePermission(req.params.permissionId);
      return res.status(200).json({ success: true, message: "Permission revoked" });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async getRepositoryPolicies(req, res) {
    try {
      const policies = await rbacService.getRepositoryPolicies(req.params.repositoryId);
      return res.status(200).json({ success: true, policies });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async updateBranchProtection(req, res) {
    try {
      const { branchName, policies } = req.body;
      const doc = await rbacService.updateBranchProtection(req.params.repositoryId, branchName, policies, req.user.id);
      return res.status(200).json({ success: true, message: "Branch protection updated", data: doc });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }
}

module.exports = new PermissionController();
