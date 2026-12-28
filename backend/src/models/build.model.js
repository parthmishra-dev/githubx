const mongoose = require("mongoose");

const buildSchema = new mongoose.Schema(
  {
    repository: { type: mongoose.Schema.Types.ObjectId, ref: "Repository", required: true, index: true },
    buildNumber: { type: Number, required: true },
    
    buildStatus: {
      type: String,
      enum: ["PENDING", "IN_PROGRESS", "SUCCESS", "FAILED"],
      default: "PENDING"
    },
    
    logs: [{ type: String }],
    artifacts: [{ type: String }], // Paths to compiled binaries or docker images
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Build", buildSchema);
