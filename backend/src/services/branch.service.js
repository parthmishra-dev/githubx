const Branch = require(
  "../models/branch.model"
);

const Repo = require(
  "../models/repo.model"
);

const {
  createBranchStructure,
  deleteBranchStructure,
} = require(
  "./filesystem.service"
);

class BranchService {
  /* ======================================= */
  /* CREATE BRANCH */
  /* ======================================= */

  async createBranch(
    data,
    userId
  ) {
    const {
      repositoryId,
      branchName,
      sourceBranch = "main",
    } = data;

    /* CHECK REPOSITORY */

    const repository =
      await Repo.findById(
        repositoryId
      );

    if (!repository) {
      throw new Error(
        "Repository not found"
      );
    }

    /* CHECK EXISTING BRANCH */

    const existingBranch =
      await Branch.findOne({
        repository:
          repositoryId,
        name: branchName,
      });

    if (existingBranch) {
      throw new Error(
        "Branch already exists"
      );
    }

    /* CREATE REAL FILESYSTEM BRANCH */

    await createBranchStructure({
      repoId: repositoryId,
      sourceBranch,
      newBranch: branchName,
    });

    const branch =
      await Branch.create({
        name: branchName,

        repository:
          repositoryId,

        createdBy: userId,

        sourceBranch,

        status: "active",
      });

    try {
      const auditService = require("./audit.service");
      await auditService.createAuditLog({
        eventType: "BRANCH_CREATED",
        entityType: "Branch",
        entityId: branch._id,
        user: userId,
        repository: repositoryId,
        metadata: { branchName, sourceBranch }
      });
    } catch (e) {}

    return branch;
  }

  /* ======================================= */
  /* GET REPOSITORY BRANCHES */
  /* ======================================= */

  async getRepositoryBranches(
    repositoryId
  ) {
    return await Branch.find({
      repository:
        repositoryId,

      status: "active",
    })
      .populate(
        "createdBy",
        "username email"
      )
      .sort({
        createdAt: -1,
      });
  }

  /* ======================================= */
  /* DELETE BRANCH */
  /* ======================================= */

  async deleteBranch(
    branchId
  ) {
    const branch =
      await Branch.findById(
        branchId
      );

    if (!branch) {
      throw new Error(
        "Branch not found"
      );
    }

    /* PREVENT MAIN BRANCH DELETE */

    if (branch.isDefault) {
      throw new Error(
        "Default branch cannot be deleted"
      );
    }

    branch.status =
      "deleted";

    await branch.save();

    await deleteBranchStructure({
      repoId: branch.repository,
      branch: branch.name,
    });

    try {
      const auditService = require("./audit.service");
      // Note: Delete branch doesn't necessarily have a user context in this service method
      // so we omit user or require the caller to pass it. We'll just omit for simplicity.
      await auditService.createAuditLog({
        eventType: "BRANCH_DELETED",
        entityType: "Branch",
        entityId: branch._id,
        repository: branch.repository,
        metadata: { branchName: branch.name }
      });
    } catch (e) {}

    return {
      success: true,
      message:
        "Branch deleted successfully",
    };
  }
}

module.exports =
  new BranchService();
