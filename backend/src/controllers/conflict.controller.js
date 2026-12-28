const conflictService = require("../services/conflict.service");

class ConflictController {
  async detectConflicts(req, res) {
    try {
      const { repoId, sourceBranch, targetBranch } = req.body;

      if (!repoId || !sourceBranch || !targetBranch) {
        return res.status(400).json({
          success: false,
          message: "repoId, sourceBranch, and targetBranch are required",
        });
      }

      const result = await conflictService.detectConflicts(repoId, sourceBranch, targetBranch);

      return res.status(200).json({
        success: true,
        result
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Failed to detect conflicts",
        error: error.message
      });
    }
  }

  async generateConflict(req, res) {
    try {
      const { repoId, sourceBranch, targetBranch } = req.body;

      if (!repoId || !sourceBranch || !targetBranch) {
        return res.status(400).json({
          success: false,
          message: "repoId, sourceBranch, and targetBranch are required",
        });
      }

      const conflict = await conflictService.generateConflict(repoId, sourceBranch, targetBranch);

      return res.status(200).json({
        success: true,
        conflict
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Failed to generate conflict",
        error: error.message
      });
    }
  }

  async resolveConflict(req, res) {
    try {
      const { conflictId, resolvedContent } = req.body;
      const userId = req.user.id;

      if (!conflictId || resolvedContent === undefined) {
        return res.status(400).json({
          success: false,
          message: "conflictId and resolvedContent are required",
        });
      }

      const conflict = await conflictService.resolveConflict(conflictId, resolvedContent, userId);

      return res.status(200).json({
        success: true,
        message: "Conflict resolved successfully",
        conflict
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Failed to resolve conflict",
        error: error.message
      });
    }
  }

  async finalizeMerge(req, res) {
    try {
      const { conflictId } = req.body;
      const authorId = req.user.id;

      if (!conflictId) {
        return res.status(400).json({
          success: false,
          message: "conflictId is required",
        });
      }

      const commit = await conflictService.finalizeMerge(conflictId, authorId);

      return res.status(200).json({
        success: true,
        message: "Merge finalized successfully",
        commit
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Failed to finalize merge",
        error: error.message
      });
    }
  }
}

module.exports = new ConflictController();