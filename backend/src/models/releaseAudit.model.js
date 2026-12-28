const mongoose = require("mongoose");

const releaseAuditSchema = new mongoose.Schema(
  {
    releasePlan: { type: mongoose.Schema.Types.ObjectId, ref: "ReleasePlan", required: true },
    eventType: { type: String, required: true }, // e.g., "APPROVED", "DEPLOYED", "ROLLED_BACK"
    actor: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    metadata: { type: mongoose.Schema.Types.Mixed },
    timestamp: { type: Date, default: Date.now }
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("ReleaseAudit", releaseAuditSchema);
