const mongoose = require("mongoose");

const dependencyGraphSchema = new mongoose.Schema(
  {
    repository: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Repository",
      required: true,
      index: true,
    },
    nodes: [
      {
        id: { type: String, required: true },
        label: { type: String, required: true },
        type: { type: String }, // e.g., 'controller', 'service', 'database'
      },
    ],
    edges: [
      {
        source: { type: String, required: true },
        target: { type: String, required: true },
        relationship: { type: String }, // e.g., 'imports', 'calls', 'extends'
      },
    ],
    graphMetadata: {
      totalNodes: { type: Number, default: 0 },
      totalEdges: { type: Number, default: 0 },
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("DependencyGraph", dependencyGraphSchema);
