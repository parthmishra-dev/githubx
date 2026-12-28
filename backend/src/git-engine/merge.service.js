const conflictResolver =
  require(
    "./conflictResolver.service"
  );

const Commit = require(
  "../models/commit.model"
);

const {
  generateHash,
} = require(
  "../utils/hash"
);

class MergeService {
  async mergeBranches({
    repositoryId,
    sourceBranch,
    targetBranch,
    author,
  }) {
    // Latest source commit
    const sourceCommit =
      await Commit.findOne({
        repository:
          repositoryId,

        branch:
          sourceBranch,
      }).sort({
        createdAt: -1,
      });

    // Latest target commit
    const targetCommit =
      await Commit.findOne({
        repository:
          repositoryId,

        branch:
          targetBranch,
      }).sort({
        createdAt: -1,
      });

    if (!sourceCommit) {
      throw new Error(
        "Source branch commit not found"
      );
    }

    if (!targetCommit) {
      throw new Error(
        "Target branch commit not found"
      );
    }


    // Detect conflicts
    const conflicts =
      conflictResolver.detectConflicts(
        sourceCommit.files,
        targetCommit.files
      );

    // Stop merge if conflicts exist
    if (conflicts.length > 0) {
      throw new Error(
        JSON.stringify({
          type: "MERGE_CONFLICT",
          conflicts,
        })
      );
    }

    
    // Merge files
    const mergedFiles = [
      ...targetCommit.files,
    ];

    sourceCommit.files.forEach(
      (sourceFile) => {
        const existingIndex =
          mergedFiles.findIndex(
            (file) =>
              file.filename ===
              sourceFile.filename
          );

        // Replace existing file
        if (
          existingIndex !== -1
        ) {
          mergedFiles[
            existingIndex
          ] = sourceFile;
        } else {
          // Add new file
          mergedFiles.push(
            sourceFile
          );
        }
      }
    );

    // Create merge commit hash
    const mergeHash =
      generateHash(
        JSON.stringify(
          mergedFiles
        ) + Date.now()
      );

    // Create merge commit
    const mergeCommit =
      await Commit.create({
        repository:
          repositoryId,

        branch:
          targetBranch,

        author,

        message: `Merge branch '${sourceBranch}' into '${targetBranch}'`,

        parentCommit:
          targetCommit._id,

        files:
          mergedFiles,

        commitHash:
          mergeHash,
      });

    return mergeCommit;
  }
}

module.exports =
  new MergeService();