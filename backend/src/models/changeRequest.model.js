const mongoose = require("mongoose");

const changeRequestSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    riskLevel: {
      type: String,
      enum: ["LOW", "MEDIUM", "HIGH", "CRITICAL"],
      default: "LOW"
    },
    releasePlan: { type: mongoose.Schema.Types.ObjectId, ref: "ReleasePlan" },
    status: {
      type: String,
      enum: ["PENDING", "APPROVED", "REJECTED", "IMPLEMENTED"],
      default: "PENDING"
    }
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("ChangeRequest", changeRequestSchema);
