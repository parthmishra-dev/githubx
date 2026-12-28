const mongoose = require("mongoose");

const alertSchema = new mongoose.Schema(
  {
    service: { type: String, required: true, index: true },
    alertType: { type: String, required: true }, // e.g. "HIGH_CPU", "LATENCY_SPIKE"
    severity: {
      type: String,
      enum: ["CRITICAL", "WARNING", "INFO"],
      default: "WARNING"
    },
    status: {
      type: String,
      enum: ["TRIGGERED", "ACKNOWLEDGED", "RESOLVED"],
      default: "TRIGGERED"
    },
    description: { type: String },
    triggeredAt: { type: Date, default: Date.now },
    resolvedAt: { type: Date }
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Alert", alertSchema);
