const mongoose = require("mongoose");

const aiGenerationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    repository: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Repository",
      required: true,
      index: true,
    },
    prompt: {
      type: String,
      required: true,
    },
    generationType: {
      type: String, // 'code', 'component', 'schema', 'api', 'test', 'workflow', 'readme', 'module'
      required: true,
    },
    generatedCode: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "generated", "saved", "rejected"],
      default: "generated",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("AiGeneration", aiGenerationSchema);
