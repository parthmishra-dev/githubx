const mongoose = require("mongoose");

const repositoryHealthSchema = new mongoose.Schema(
  {
    repository: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Repository",
      required: true,
      index: true,
    },
    securityScore: {
      type: Number,
      default: 100, // 0 - 100
    },
    performanceScore: {
      type: Number,
      default: 100,
    },
    maintainabilityScore: {
      type: Number,
      default: 100,
    },
    architectureScore: {
      type: Number,
      default: 100,
    },
    qualityScore: {
      type: Number,
      default: 100,
    },
    overallScore: {
      type: Number,
      default: 100,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("RepositoryHealth", repositoryHealthSchema);
