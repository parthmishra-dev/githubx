const mongoose = require("mongoose");

const evidenceSchema = new mongoose.Schema(
  {
    framework: { type: mongoose.Schema.Types.ObjectId, ref: "ComplianceFramework", required: true },
    control: { type: mongoose.Schema.Types.ObjectId, ref: "Control", required: true },
    evidenceType: { type: String, required: true }, // e.g., "LOG_FILE", "SCREENSHOT", "SYSTEM_STATE"
    fileReference: { type: String, required: true },
    collectedAt: { type: Date, default: Date.now }
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Evidence", evidenceSchema);
