const Repository = require("../models/repo.model");
const { getRepositoryTree, getBranchPath } = require("./filesystem.service");
const fs = require("fs-extra");

class CheckoutService {
  async switchBranch(repositoryId, branchName) {
    // 1. Verify repository exists
    const repo = await Repository.findById(repositoryId);
    if (!repo) {
      throw new Error("Repository not found");
    }

    try {
      // 2. Verify branch folder exists physically
      const branchPath = getBranchPath(repositoryId, branchName);
      if (!(await fs.pathExists(branchPath))) {
        throw new Error("Branch not found");
      }

      // Load repository tree
      const tree = await getRepositoryTree(repositoryId, branchName);

      // 3. Update active branch
      repo.currentBranch = branchName;
      await repo.save();

      // 4. Return updated data
      return {
        repositoryId: repo._id,
        currentBranch: repo.currentBranch,
        tree,
      };
    } catch (error) {
      if (error.code === 'ENOENT') {
        throw new Error("Branch not found");
      }
      throw error;
    }
  }
}

module.exports = new CheckoutService();
