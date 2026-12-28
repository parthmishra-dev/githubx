const mongoose = require("mongoose");

const engineeringReportSchema = new mongoose.Schema(
  {
    reportType: {
      type: String, // 'executive', 'organization', 'department'
      required: true,
    },
    scope: { type: String, required: true }, // ID of the organization or department
    summary: { type: String, required: true },
    metrics: { type: mongoose.Schema.Types.Mixed }, // Aggregate statistics
    recommendations: { type: String },
    generatedAt: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("EngineeringReport", engineeringReportSchema);
