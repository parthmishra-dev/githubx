const mongoose = require("mongoose");

const technicalDebtSchema = new mongoose.Schema(
  {
    repository: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Repository",
      required: true,
      index: true,
    },
    category: {
      type: String, // 'architecture', 'code', 'dependency', 'infrastructure', 'workflow'
      required: true,
    },
    severity: {
      type: String, // 'high', 'medium', 'low'
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    recommendation: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["open", "resolved", "ignored"],
      default: "open",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("TechnicalDebt", technicalDebtSchema);
