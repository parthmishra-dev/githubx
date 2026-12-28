const mongoose = require("mongoose");

const repositoryKnowledgeSchema = new mongoose.Schema(
  {
    repository: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Repository",
      required: true,
      unique: true,
      index: true,
    },
    summary: {
      type: String,
      default: "",
    },
    techStack: [
      {
        type: String,
      },
    ],
    architecture: {
      type: String,
      default: "",
    },
    importantFiles: [
      {
        type: String,
      },
    ],
    features: [
      {
        type: String,
      },
    ],
    indexedFiles: {
      type: Number,
      default: 0,
    },
    lastIndexedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("RepositoryKnowledge", repositoryKnowledgeSchema);
