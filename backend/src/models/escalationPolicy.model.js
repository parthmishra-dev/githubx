const mongoose = require("mongoose");

const escalationPolicySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    severity: { type: String, required: true }, // e.g., "SEV-1"
    
    steps: [
      {
        delayMinutes: { type: Number, default: 0 },
        targetType: { type: String, enum: ["USER", "TEAM", "SCHEDULE"], required: true },
        targetId: { type: mongoose.Schema.Types.ObjectId, required: true }
      }
    ]
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("EscalationPolicy", escalationPolicySchema);
