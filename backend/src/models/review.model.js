const mongoose = require("mongoose");

const issueSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ["bug", "security", "performance", "style", "other"],
    default: "other"
  },
  severity: {
    type: String,
    enum: ["LOW", "MEDIUM", "HIGH", "CRITICAL"],
    default: "LOW"
  },
  message: {
    type: String,
    required: true
  },
  file: String,
  line: Number
});

const suggestionSchema = new mongoose.Schema({
  title: String,
  description: String
});

const reviewSchema = new mongoose.Schema(
  {
    pullRequest: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PullRequest",
      required: true,
    },
    repository: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Repository",
      required: true,
    },
    summary: {
      type: String,
      default: "",
    },
    riskLevel: {
      type: String,
      enum: ["LOW", "MEDIUM", "HIGH", "CRITICAL"],
      default: "LOW",
    },
    reviewer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    decision: {
      type: String,
      enum: ["APPROVED", "CHANGES_REQUESTED", "COMMENTED"],
    },
    comment: {
      type: String,
      default: "",
    },
    issues: [issueSchema],
    suggestions: [suggestionSchema],
    reviewedFiles: [String],
    aiProvider: {
      type: String,
    },
    createdByAI: {
      type: Boolean,
      default: false,
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Review", reviewSchema);
