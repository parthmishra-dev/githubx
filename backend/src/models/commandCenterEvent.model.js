const mongoose = require("mongoose");

const commandCenterEventSchema = new mongoose.Schema(
  {
    eventType: { type: String, required: true }, // e.g., "INCIDENT_TRIGGERED", "COST_ANOMALY"
    source: { type: String, required: true }, // e.g., "OBSERVABILITY_PLATFORM", "FINOPS_PLATFORM"
    severity: { type: String, enum: ["INFO", "WARNING", "CRITICAL"], default: "INFO" },
    metadata: { type: mongoose.Schema.Types.Mixed },
    timestamp: { type: Date, default: Date.now }
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("CommandCenterEvent", commandCenterEventSchema);
