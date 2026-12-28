const mongoose = require("mongoose");

const releasePlanSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    version: { type: String, required: true },
    repositories: [{ type: mongoose.Schema.Types.ObjectId, ref: "Repository" }],
    services: [{ type: String }],
    releaseDate: { type: Date },
    status: {
      type: String,
      enum: ["DRAFT", "SCHEDULED", "IN_PROGRESS", "COMPLETED", "FAILED", "ROLLED_BACK"],
      default: "DRAFT"
    }
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("ReleasePlan", releasePlanSchema);
