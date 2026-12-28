const mongoose = require("mongoose");

const environmentSchema = new mongoose.Schema(
  {
    repository: { type: mongoose.Schema.Types.ObjectId, ref: "Repository", required: true, index: true },
    name: { type: String, required: true }, // e.g., "Production", "Preview"
    
    variables: [
      {
        key: { type: String, required: true },
        value: { type: String, required: true }, // In production, this must be encrypted
        isSecret: { type: Boolean, default: false }
      }
    ],
    
    domains: [{ type: String }],
    
    status: {
      type: String,
      enum: ["ACTIVE", "INACTIVE", "DEGRADED"],
      default: "ACTIVE"
    }
  },
  {
    timestamps: true,
  }
);

// Compound index to ensure environment names are unique per repository
environmentSchema.index({ repository: 1, name: 1 }, { unique: true });

module.exports = mongoose.model("Environment", environmentSchema);
