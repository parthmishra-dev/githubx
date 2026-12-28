const mongoose = require("mongoose");

const architectureReportSchema = new mongoose.Schema(
  {
    repository: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Repository",
      required: true,
      index: true,
    },
    architectureScore: { type: Number, default: 100 },
    scalabilityScore: { type: Number, default: 100 },
    maintainabilityScore: { type: Number, default: 100 },
    modularityScore: { type: Number, default: 100 },
    technicalDebtScore: { type: Number, default: 100 },
    overallHealthScore: { type: Number, default: 100 },
    summary: { type: String, required: true },
    recommendations: { type: String, required: true },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("ArchitectureReport", architectureReportSchema);
