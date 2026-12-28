const mongoose = require("mongoose");

const aiUsageSchema = new mongoose.Schema(
  {
    repository: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Repository",
      index: true, // Some tasks might not be repo-specific
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      index: true, // Some might be system-level, but usually we track per user
    },
    feature: {
      type: String,
      required: true,
      index: true,
      // e.g. 'bugDetection', 'architectureReview', 'copilot', 'sprintPlanner'
    },
    tokensPrompt: {
      type: Number,
      default: 0,
    },
    tokensResponse: {
      type: Number,
      default: 0,
    },
    totalTokens: {
      type: Number,
      default: 0,
    },
    costEstimated: {
      type: Number,
      default: 0, // Store in USD for potential chargeback/billing
    },
    model: {
      type: String, // e.g. 'gemini-2.5-flash'
      default: 'unknown'
    }
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("AiUsage", aiUsageSchema);
