const mongoose = require("mongoose");

const engineeringInsightSchema = new mongoose.Schema(
  {
    organization: { type: String, index: true }, // Using String ID for multi-tenant simulation
    team: { type: String, index: true },
    project: { type: mongoose.Schema.Types.ObjectId, ref: "Project", index: true },
    repository: { type: mongoose.Schema.Types.ObjectId, ref: "Repository", index: true },
    
    insightType: {
      type: String, // 'repository', 'team', 'project', 'organization', 'executive'
      required: true,
    },
    summary: { type: String, required: true },
    recommendations: { type: String },
    
    // Storing aggregated metrics snapshot at time of generation
    metrics: { type: mongoose.Schema.Types.Mixed },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("EngineeringInsight", engineeringInsightSchema);
