const mongoose = require("mongoose");

const capacityAnalysisSchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true,
    },
    team: {
      type: String, // String representation if no formal team model is linked
      required: true,
    },
    availableCapacity: { type: Number, default: 0 }, // Total Story Points
    allocatedCapacity: { type: Number, default: 0 }, // Used Story Points
    remainingCapacity: { type: Number, default: 0 },
    forecast: { type: String },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("CapacityAnalysis", capacityAnalysisSchema);
