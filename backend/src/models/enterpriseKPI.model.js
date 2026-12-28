const mongoose = require("mongoose");

const enterpriseKPISchema = new mongoose.Schema(
  {
    category: { type: String, required: true }, // e.g., "ENGINEERING", "FINANCIAL"
    metric: { type: String, required: true }, // e.g., "Deployment Frequency"
    value: { type: mongoose.Schema.Types.Mixed, required: true },
    trend: { type: String, enum: ["UP", "DOWN", "STABLE"] },
    timestamp: { type: Date, default: Date.now }
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("EnterpriseKPI", enterpriseKPISchema);
