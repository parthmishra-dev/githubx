const mongoose = require("mongoose");

const serviceStatusSchema = new mongoose.Schema(
  {
    service: { type: String, required: true, unique: true },
    status: {
      type: String,
      enum: ["OPERATIONAL", "DEGRADED", "PARTIAL_OUTAGE", "MAJOR_OUTAGE", "MAINTENANCE"],
      default: "OPERATIONAL"
    },
    availability: { type: Number, default: 100.0 }, // Percentage
    healthScore: { type: Number, default: 100 } // 0-100
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("ServiceStatus", serviceStatusSchema);
