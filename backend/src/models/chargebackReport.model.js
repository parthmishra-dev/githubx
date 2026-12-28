const mongoose = require("mongoose");

const chargebackReportSchema = new mongoose.Schema(
  {
    scope: { type: String, required: true }, // e.g., "TEAM"
    scopeId: { type: String, required: true },
    period: { type: String, required: true }, // e.g., "Q3-2026"
    cost: { type: Number, required: true },
    allocationDetails: { type: mongoose.Schema.Types.Mixed } // e.g., { "Compute": 500, "Storage": 120 }
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("ChargebackReport", chargebackReportSchema);
