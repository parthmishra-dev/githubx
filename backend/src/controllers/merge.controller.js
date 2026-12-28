const mergeService = require("../services/merge.service");

class MergeController {
  async compareBranches(req, res) {
    try {
      const { repoId, sourceBranch, targetBranch } = req.body;

      if (!repoId || !sourceBranch || !targetBranch) {
        return res.status(400).json({
          success: false,
          message: "repoId, sourceBranch, and targetBranch are required",
        });
      }

      const comparison = await mergeService.compareBranches(repoId, sourceBranch, targetBranch);

      return res.status(200).json({
        success: true,
        comparison
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Failed to compare branches",
        error: error.message
      });
    }
  }

  async executeMerge(req, res) {
    try {
      const { repoId, sourceBranch, targetBranch } = req.body;
      const authorId = req.user.id;

      if (!repoId || !sourceBranch || !targetBranch) {
        return res.status(400).json({
          success: false,
          message: "repoId, sourceBranch, and targetBranch are required",
        });
      }

      const result = await mergeService.executeMerge(repoId, sourceBranch, targetBranch, authorId);

      return res.status(200).json(result);
    } catch (error) {
      if (error.message === "Merge conflicts detected") {
        return res.status(409).json({
          success: false,
          message: error.message,
          conflicts: error.conflicts
        });
      }

      return res.status(500).json({
        success: false,
        message: "Failed to execute merge",
        error: error.message
      });
    }
  }
}

module.exports = new MergeController();