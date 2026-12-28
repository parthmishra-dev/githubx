const mongoose = require("mongoose");

const releaseSchema = new mongoose.Schema(
  {
    repository: { type: mongoose.Schema.Types.ObjectId, ref: "Repository", required: true, index: true },
    version: { type: String, required: true }, // e.g., "v1.2.0"
    
    deployment: { type: mongoose.Schema.Types.ObjectId, ref: "Deployment", required: true },
    
    releaseNotes: { type: String },
    
    status: {
      type: String,
      enum: ["DRAFT", "PUBLISHED", "ROLLED_BACK"],
      default: "PUBLISHED"
    }
  },
  {
    timestamps: true,
  }
);

// Compound index to ensure version strings are unique per repository
releaseSchema.index({ repository: 1, version: 1 }, { unique: true });

module.exports = mongoose.model("Release", releaseSchema);
