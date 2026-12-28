const mongoose = require("mongoose");

const complianceFrameworkSchema = new mongoose.Schema(
  {
    name: { type: String, required: true }, // e.g., "SOC 2 Type II"
    frameworkType: { type: String, required: true }, // e.g., "SECURITY", "PRIVACY"
    controlsCount: { type: Number, default: 0 },
    passingControls: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["ACTIVE", "INACTIVE", "ARCHIVED"],
      default: "ACTIVE"
    }
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("ComplianceFramework", complianceFrameworkSchema);
