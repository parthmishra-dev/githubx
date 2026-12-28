const mongoose = require("mongoose");

const releaseCalendarSchema = new mongoose.Schema(
  {
    releasePlan: { type: mongoose.Schema.Types.ObjectId, ref: "ReleasePlan", required: true },
    environment: { type: String, required: true }, // e.g., "PRODUCTION"
    scheduledTime: { type: Date, required: true },
    status: {
      type: String,
      enum: ["PENDING", "ACTIVE", "COMPLETED", "CANCELLED"],
      default: "PENDING"
    }
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("ReleaseCalendar", releaseCalendarSchema);
