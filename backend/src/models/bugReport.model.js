const mongoose = require("mongoose");

const bugReportSchema = new mongoose.Schema(
  {
    repository: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Repository",
      required: true,
      index: true,
    },
    targetType: {
      type: String, // 'repository', 'file', 'pull_request', 'commit'
      required: true,
    },
    targetId: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["scanning", "completed", "failed"],
      default: "scanning",
    },
    totalIssues: {
      type: Number,
      default: 0,
    },
    issues: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "CodeIssue",
      },
    ],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("BugReport", bugReportSchema);
