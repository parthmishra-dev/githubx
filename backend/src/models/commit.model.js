const mongoose = require(
  "mongoose"
);

const fileSnapshotSchema =
  new mongoose.Schema({
    filename: {
      type: String,
      required: true,
    },

    content: {
      type: String,
      required: true,
    },

    hash: {
      type: String,
      required: true,
    },
  });

const commitSchema =
  new mongoose.Schema(
    {
      repository: {
        type:
          mongoose.Schema.Types.ObjectId,
        ref: "Repository",
        required: true,
      },

      branch: {
        type: String,
        required: true,
      },

      author: {
        type:
          mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },

      message: {
        type: String,
        required: true,
      },

      parentCommit: {
        type:
          mongoose.Schema.Types.ObjectId,
        ref: "Commit",
        default: null,
      },

      pullRequest: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "PullRequest",
        default: null,
      },

      files: [
        fileSnapshotSchema,
      ],

      isMergeCommit: {
        type: Boolean,
        default: false,
      },

      mergeSource: {
        type: String,
        default: null,
      },

      mergeTarget: {
        type: String,
        default: null,
      },

      commitHash: {
        type: String,
        required: true,
        unique: true,
      },
    },
    {
      timestamps: true,
    }
  );

// Add Database Stabilization Indexes
commitSchema.index({ repository: 1, branch: 1, createdAt: -1 });
commitSchema.index({ author: 1, createdAt: -1 });

module.exports =
  mongoose.model(
    "Commit",
    commitSchema
  );