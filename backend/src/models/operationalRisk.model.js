const mongoose = require("mongoose");

const operationalRiskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    severity: { type: String, enum: ["LOW", "MEDIUM", "HIGH", "CRITICAL"], required: true },
    category: { type: String, required: true }, // e.g., "FINANCIAL", "ENGINEERING", "RELIABILITY"
    impact: { type: String },
    status: { type: String, enum: ["OPEN", "MITIGATED", "ACCEPTED"], default: "OPEN" },
    owner: { type: String }
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("OperationalRisk", operationalRiskSchema);
