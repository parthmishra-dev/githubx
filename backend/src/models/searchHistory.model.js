const mongoose = require("mongoose");

const searchHistorySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    query: {
      type: String,
      required: true,
      trim: true,
    },
    searchType: {
      type: String,
      enum: [
        "global",
        "repository",
        "code",
        "file",
        "commit",
        "branch",
        "pullrequest",
        "issue",
        "project",
        "team",
        "organization",
        "user",
        "workflow",
        "deployment",
        "semantic"
      ],
      default: "global",
    },
    filters: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

// Keep only recent history for each user (e.g. capped at N or time-based TTL)
// A TTL index could automatically delete older searches after X days.
searchHistorySchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 30 }); // 30 days

module.exports = mongoose.model("SearchHistory", searchHistorySchema);
