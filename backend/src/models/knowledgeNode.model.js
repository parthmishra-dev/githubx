const mongoose = require("mongoose");

const knowledgeNodeSchema = new mongoose.Schema(
  {
    entityType: {
      type: String, // 'Repository', 'User', 'Commit', 'Issue', 'Service'
      required: true,
      index: true,
    },
    entityId: {
      type: String, // Stored as a string to allow varying ID structures
      required: true,
      index: true,
    },
    name: {
      type: String, // e.g., "auth-service" or "Backend-Dev-1"
      required: true,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed, // Flexible schema for diverse entities
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("KnowledgeNode", knowledgeNodeSchema);
