const mongoose = require("mongoose");

const auditSchema = new mongoose.Schema(
  {
    auditType: { type: String, required: true }, // e.g., "INTERNAL", "EXTERNAL"
    framework: { type: mongoose.Schema.Types.ObjectId, ref: "ComplianceFramework", required: true },
    status: {
      type: String,
      enum: ["SCHEDULED", "IN_PROGRESS", "REVIEW", "COMPLETED"],
      default: "SCHEDULED"
    },
    findings: [{ type: String }],
    auditor: { type: String }
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Audit", auditSchema);
