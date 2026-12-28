const mongoose = require("mongoose");

const riskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    severity: { type: String, enum: ["LOW", "MEDIUM", "HIGH", "CRITICAL"], required: true },
    impact: { type: String, enum: ["LOW", "MEDIUM", "HIGH"], required: true },
    likelihood: { type: String, enum: ["LOW", "MEDIUM", "HIGH"], required: true },
    status: {
      type: String,
      enum: ["IDENTIFIED", "MITIGATING", "MITIGATED", "ACCEPTED"],
      default: "IDENTIFIED"
    },
    owner: { type: String }
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Risk", riskSchema);
