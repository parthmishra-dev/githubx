const rbacService = require("../services/rbac.service");

const checkRepoAccess = (requiredPermission) => {
  return async (req, res, next) => {
    try {
      const repositoryId = req.params.repositoryId || req.body.repositoryId;
      if (!repositoryId) {
        return res.status(400).json({ success: false, message: "Repository ID is required" });
      }

      await rbacService.validateRepositoryAccess(repositoryId, req.user.id, requiredPermission);
      next();
    } catch (error) {
      console.error(error);
      return res.status(403).json({ success: false, message: error.message });
    }
  };
};

module.exports = {
  requireReadAccess: checkRepoAccess("read"),
  requireWriteAccess: checkRepoAccess("write"),
  requireAdminAccess: checkRepoAccess("admin"),
  requireWorkflowAccess: checkRepoAccess("workflow"),
  requireDeployAccess: checkRepoAccess("deploy"),
};
