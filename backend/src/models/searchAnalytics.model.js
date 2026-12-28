const mongoose = require("mongoose");

const searchAnalyticsSchema = new mongoose.Schema(
  {
    query: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    count: {
      type: Number,
      default: 1,
    },
    resultsReturned: {
      type: Number,
      default: 0,
    },
    searchType: {
      type: String,
      default: "global",
    },
    lastSearched: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("SearchAnalytics", searchAnalyticsSchema);
