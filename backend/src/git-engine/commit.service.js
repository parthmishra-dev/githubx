const crypto = require("crypto");

const Commit = require(
  "../models/commit.model"
);

const Branch = require(
  "../models/branch.model"
);

const Repository = require(
  "../models/repo.model"
);

const {
  getRepositoryTree,
  readFile,
} = require(
  "../services/filesystem.service"
);

/* ======================================= */
/* GENERATE COMMIT HASH */
/* ======================================= */

const generateCommitHash = () => {
  return crypto
    .createHash("sha1")
    .update(
      Date.now().toString() +
        Math.random().toString()
    )
    .digest("hex");
};

/* ======================================= */
/* EXTRACT FILE SNAPSHOTS */
/* ======================================= */

const extractFilesFromTree =
  async (
    repoId,
    branch,
    tree,
    currentPath = ""
  ) => {
    let files = [];

    for (const item of tree) {
      const fullPath = currentPath
        ? `${currentPath}/${item.name}`
        : item.name;

      /* DIRECTORY */
      if (item.type === "dir") {
        const nestedFiles =
          await extractFilesFromTree(
            repoId,
            branch,
            item.children || [],
            fullPath
          );

        files.push(...nestedFiles);
      }

      /* FILE */
      if (item.type === "file") {
        const content =
          await readFile({
            repoId,
            branch,
            filePath: fullPath,
          });

        const hash = crypto
          .createHash("sha1")
          .update(content)
          .digest("hex");

        files.push({
          filename: fullPath,
          content,
          hash,
        });
      }
    }

    return files;
  };

class CommitService {
  /* ======================================= */
  /* CREATE COMMIT */
  /* ======================================= */

  async createCommit({
    repositoryId,
    branch,
    author,
    message,
    parentCommit,
    isMergeCommit = false,
    mergeSource = null,
    mergeTarget = null,
  }) {
    /* CHECK REPOSITORY */

    const repository =
      await Repository.findById(
        repositoryId
      );

    if (!repository) {
      throw new Error(
        "Repository not found"
      );
    }

    /* CHECK BRANCH */

    const existingBranch =
      await Branch.findOne({
        repository:
          repositoryId,
        name: branch,
      });

    if (!existingBranch) {
      throw new Error(
        "Branch not found"
      );
    }

    /* GET FILE TREE */

    const tree =
      await getRepositoryTree({
        repoId: repositoryId,
        branch,
      });

    /* EXTRACT FILE SNAPSHOTS */

    const files =
      await extractFilesFromTree(
        repositoryId,
        branch,
        tree
      );

    /* GENERATE HASH */

    const commitHash =
      generateCommitHash();

    /* CREATE COMMIT */

    const commit =
      await Commit.create({
        repository:
          repositoryId,
        isMergeCommit,
        mergeSource,
        mergeTarget,

        branch,

        author,

        message,

        parentCommit:
          parentCommit ||
          existingBranch.latestCommit ||
          null,

        files,

        commitHash,
      });

    /* DETECT FIXES/CLOSES TAGS */
    try {
      const issueWorkflowService = require("../services/issueWorkflow.service");
      await issueWorkflowService.detectLinkedPRs({ description: message }); // re-use detect logic for commit message
    } catch (err) {
      console.error("Failed to parse issues in commit:", err.message);
    }

    /* UPDATE BRANCH */

    existingBranch.latestCommit =
      commit._id;

    await existingBranch.save();

    try {
      const auditService = require("../services/audit.service");
      await auditService.createAuditLog({
        eventType: "COMMIT_CREATED",
        entityType: "Commit",
        entityId: commit._id,
        user: author,
        repository: repositoryId,
        metadata: { commitHash, branch, message }
      });
    } catch (e) {}

    return commit;
  }

  /* ======================================= */
  /* GET COMMIT HISTORY */
  /* ======================================= */

  async getCommitHistory(
    repositoryId
  ) {
    return await Commit.find({
      repository:
        repositoryId,
    })
      .populate(
        "author",
        "username email"
      )
      .sort({
        createdAt: -1,
      });
  }
}

module.exports =
  new CommitService();