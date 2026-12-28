const mongoose = require("mongoose");

const executiveReportSchema = new mongoose.Schema(
  {
    reportType: { type: String, required: true }, // e.g., "BOARD_SUMMARY", "QUARTERLY_REVIEW"
    organization: { type: String, default: "global" },
    summary: { type: String, required: true },
    metrics: { type: mongoose.Schema.Types.Mixed },
    recommendations: [{ type: String }],
    generatedAt: { type: Date, default: Date.now }
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("ExecutiveReport", executiveReportSchema);
