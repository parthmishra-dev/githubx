const mongoose = require("mongoose");

const pullRequestSchema = new mongoose.Schema(
  {
    repository: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Repository",
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      default: "",
    },
    sourceBranch: {
      type: String,
      required: true,
    },
    targetBranch: {
      type: String,
      required: true,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    reviewers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      }
    ],
    labels: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Label",
      },
    ],
    milestone: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Milestone",
    },
    status: {
      type: String,
      enum: ["OPEN", "APPROVED", "CHANGES_REQUESTED", "MERGED", "CLOSED"],
      default: "OPEN",
    },
    mergeStatus: {
      type: String,
      enum: ["clean", "conflict", "blocked"],
      default: "clean",
    },
    mergedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    mergedAt: {
      type: Date,
    },
    closedAt: {
      type: Date,
    },
    timeline: [
      {
        action: String,
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
        },
        createdAt: {
          type: Date,
          default: Date.now,
        }
      }
    ],
  },
  { timestamps: true }
);

pullRequestSchema.index({
  title: "text",
  description: "text"
}, {
  weights: {
    title: 10,
    description: 5
  },
  name: "pr_text_index"
});

// Add Database Stabilization Indexes
pullRequestSchema.index({ repository: 1, status: 1 });
pullRequestSchema.index({ author: 1, createdAt: -1 });

module.exports = mongoose.model("PullRequest", pullRequestSchema);