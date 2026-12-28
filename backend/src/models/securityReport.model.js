const mongoose = require("mongoose");

const securityReportSchema = new mongoose.Schema(
  {
    repository: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Repository",
      required: true,
      index: true,
    },
    scanType: {
      type: String, // 'repository', 'pull_request', 'commit'
      required: true,
    },
    riskLevel: {
      type: String,
      enum: ["critical", "high", "medium", "low", "safe"],
      default: "safe",
    },
    securityScore: {
      type: Number,
      default: 100, // 0 to 100
    },
    findings: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Vulnerability",
      },
    ],
    status: {
      type: String,
      enum: ["scanning", "completed", "failed"],
      default: "scanning",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("SecurityReport", securityReportSchema);
