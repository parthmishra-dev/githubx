const mongoose = require("mongoose");

const knowledgeRelationshipSchema = new mongoose.Schema(
  {
    sourceNode: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "KnowledgeNode",
      required: true,
      index: true,
    },
    targetNode: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "KnowledgeNode",
      required: true,
      index: true,
    },
    relationshipType: {
      type: String, // 'OWNS', 'DEPENDS_ON', 'RESOLVES', 'AFFECTS', 'PART_OF'
      required: true,
      index: true,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed, // E.g., confidence score or timestamp of connection
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("KnowledgeRelationship", knowledgeRelationshipSchema);
