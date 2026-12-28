const mongoose = require("mongoose");

const healthReportSchema = new mongoose.Schema(
  {
    resourceType: {
      type: String,
      enum: ["APPLICATION", "INFRASTRUCTURE", "DATABASE", "SERVICE"],
      required: true
    },
    resourceId: { type: String, required: true },
    healthScore: { type: Number, required: true }, // 0 to 100
    availability: { type: Number }, // e.g. 99.99
    reliability: { type: Number },
    summary: { type: String },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("HealthReport", healthReportSchema);
