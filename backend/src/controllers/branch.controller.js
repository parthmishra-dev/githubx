const branchService = require("../services/branch.service");

class BranchController {
  async createBranch(req, res) {
    try {
      const branch = await branchService.createBranch(
        req.body,
        req.user.id
      );

      res.status(201).json({
        success: true,
        message: "Branch created successfully",
        branch,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }

  async getRepositoryBranches(req, res) {
    try {
      const branches = await branchService.getRepositoryBranches(
        req.params.repositoryId
      );

      res.status(200).json({
        success: true,
        branches,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  async deleteBranch(req, res) {
    try {
      const result = await branchService.deleteBranch(
        req.params.branchId
      );

      res.status(200).json(result);
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }
}

module.exports = new BranchController();