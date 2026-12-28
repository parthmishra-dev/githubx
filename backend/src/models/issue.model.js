const mongoose = require("mongoose");

const issueSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
    },
    repository: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Repository",
      required: true,
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
    },
    sprint: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Sprint",
    },
    milestone: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Milestone",
    },
    reporter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    assignees: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    labels: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Label",
      },
    ],
    type: {
      type: String,
      enum: ["bug", "feature", "enhancement", "task", "incident", "security", "documentation", "question"],
      default: "task",
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high", "critical", "blocker"],
      default: "medium",
    },
    status: {
      type: String,
      enum: ["open", "triaged", "in-progress", "review", "testing", "resolved", "closed", "reopened"],
      default: "open",
    },
    linkedPullRequests: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "PullRequest",
      },
    ],
    linkedCommits: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Commit",
      },
    ],
    linkedBranches: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Branch",
      },
    ],
    attachments: [
      {
        name: String,
        url: String,
      },
    ],
    watchers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
  },
  {
    timestamps: true,
  }
);

issueSchema.index({
  title: "text",
  description: "text"
}, {
  weights: {
    title: 10,
    description: 5
  },
  name: "issue_text_index"
});

// Database Optimization Indexes
issueSchema.index({ repository: 1, status: 1 });
issueSchema.index({ repository: 1, assignees: 1 });
issueSchema.index({ reporter: 1 });

module.exports = mongoose.model("Issue", issueSchema);