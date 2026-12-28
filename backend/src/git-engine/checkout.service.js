const Commit = require(
  "../models/commit.model"
);

class CheckoutService {
  async checkoutCommit(
    commitHash
  ) {
    // Find commit
    const commit =
      await Commit.findOne({
        commitHash,
      });

    if (!commit) {
      throw new Error(
        "Commit not found"
      );
    }

    // Restore snapshot
    const restoredFiles =
      commit.files.map(
        (file) => ({
          filename:
            file.filename,

          content:
            file.content,

          hash: file.hash,
        })
      );

    return {
      commitHash:
        commit.commitHash,

      branch:
        commit.branch,

      restoredFiles,
    };
  }
}

module.exports =
  new CheckoutService();