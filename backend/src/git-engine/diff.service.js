const Diff = require(
  "diff"
);

class DiffService {
  generateDiff(
    oldContent,
    newContent
  ) {
    return Diff.createPatch(
      "file",
      oldContent,
      newContent
    );
  }

  getChangedLines(
    oldContent,
    newContent
  ) {
    const changes =
      Diff.diffLines(
        oldContent,
        newContent
      );

    let additions = 0;
    let deletions = 0;

    changes.forEach(
      (part) => {
        if (part.added) {
          additions +=
            part.count || 0;
        }

        if (part.removed) {
          deletions +=
            part.count || 0;
        }
      }
    );

    return {
      additions,
      deletions,
      changes,
    };
  }

  generateSummary(
    oldContent,
    newContent
  ) {
    const result =
      this.getChangedLines(
        oldContent,
        newContent
      );

    return {
      totalAdditions:
        result.additions,

      totalDeletions:
        result.deletions,

      totalChanges:
        result.additions +
        result.deletions,
    };
  }

  async getBranchDiff(repoId, sourceBranch, targetBranch) {
    const mergeService = require("./merge.service");
    const { getBranchPath } = require("./filesystem.service");
    const fs = require("fs-extra");
    const path = require("path");

    const comparison = await mergeService.compareBranches(repoId, sourceBranch, targetBranch);
    const sourcePath = getBranchPath(repoId, sourceBranch);
    const targetPath = getBranchPath(repoId, targetBranch);

    const diffs = [];

    // Added files (in source but not in target)
    for (const file of comparison.added) {
      const content = await fs.readFile(path.join(sourcePath, file), "utf-8");
      const patch = this.generateDiff("", content);
      diffs.push({ file, patch, type: "added" });
    }

    // Deleted files (in target but not in source)
    for (const file of comparison.deleted) {
      const content = await fs.readFile(path.join(targetPath, file), "utf-8");
      const patch = this.generateDiff(content, "");
      diffs.push({ file, patch, type: "deleted" });
    }

    // Modified files
    for (const file of comparison.modified) {
      const sourceContent = await fs.readFile(path.join(sourcePath, file), "utf-8");
      const targetContent = await fs.readFile(path.join(targetPath, file), "utf-8");
      const patch = this.generateDiff(targetContent, sourceContent);
      diffs.push({ file, patch, type: "modified" });
    }

    return diffs;
  }
}

module.exports = new DiffService();