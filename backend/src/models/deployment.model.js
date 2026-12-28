const mongoose = require("mongoose");

const deploymentSchema = new mongoose.Schema(
  {
    repository: { type: mongoose.Schema.Types.ObjectId, ref: "Repository", required: true, index: true },
    branch: { type: String, default: "main" },
    commit: { type: String, required: true },
    environment: { type: mongoose.Schema.Types.ObjectId, ref: "Environment", required: true },
    
    status: {
      type: String,
      enum: ["QUEUED", "BUILDING", "DEPLOYING", "RUNNING", "FAILED", "ROLLED_BACK"],
      default: "QUEUED"
    },
    
    deploymentUrl: { type: String }, // The live PaaS URL
    buildId: { type: mongoose.Schema.Types.ObjectId, ref: "Build" },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Deployment", deploymentSchema);
