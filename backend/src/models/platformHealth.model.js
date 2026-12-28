const mongoose = require("mongoose");

const platformHealthSchema = new mongoose.Schema(
  {
    organization: { type: String, default: "global" },
    platformScore: { type: Number, required: true },
    engineeringScore: { type: Number, required: true },
    securityScore: { type: Number, required: true },
    complianceScore: { type: Number, required: true },
    financialScore: { type: Number, required: true },
    operationalScore: { type: Number, required: true }
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("PlatformHealth", platformHealthSchema);
