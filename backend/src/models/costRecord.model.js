const mongoose = require("mongoose");

const costRecordSchema = new mongoose.Schema(
  {
    resourceType: { type: String, required: true }, // e.g., "EC2_INSTANCE", "KUBERNETES_POD"
    resourceId: { type: String, required: true },
    cost: { type: Number, required: true },
    currency: { type: String, default: "USD" },
    period: {
      type: String,
      enum: ["DAILY", "WEEKLY", "MONTHLY", "ANNUAL"],
      default: "DAILY"
    },
    metadata: { type: mongoose.Schema.Types.Mixed }
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("CostRecord", costRecordSchema);
