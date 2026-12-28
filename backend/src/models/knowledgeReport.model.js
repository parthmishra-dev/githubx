const mongoose = require("mongoose");

const knowledgeReportSchema = new mongoose.Schema(
  {
    scope: { type: String, required: true, index: true }, // e.g. Repository ID
    knowledgeScore: { type: Number, default: 0 },
    coverageScore: { type: Number, default: 0 },
    relationshipScore: { type: Number, default: 0 },
    summary: { type: String },
    recommendations: { type: String },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("KnowledgeReport", knowledgeReportSchema);
