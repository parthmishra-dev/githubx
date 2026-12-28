const mongoose = require("mongoose");

const containerSchema = new mongoose.Schema(
  {
    repository: { type: mongoose.Schema.Types.ObjectId, ref: "Repository", required: true, index: true },
    image: { type: String, required: true }, // e.g. registry.example.com/org/repo
    tag: { type: String, default: "latest" },
    
    status: {
      type: String,
      enum: ["BUILDING", "READY", "DEPLOYED", "FAILED"],
      default: "BUILDING"
    },
    
    resources: {
      cpu: { type: String, default: "0.5" },
      memory: { type: String, default: "512Mi" }
    }
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Container", containerSchema);
