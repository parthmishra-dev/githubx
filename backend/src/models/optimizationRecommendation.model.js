const mongoose = require("mongoose");

const optimizationRecommendationSchema = new mongoose.Schema(
  {
    resource: { type: String, required: true }, // e.g., "K8s Deployment 'Auth'"
    recommendation: { type: String, required: true },
    potentialSavings: { type: Number, required: true }, // Estimated monthly savings
    priority: { type: String, enum: ["LOW", "MEDIUM", "HIGH"], default: "MEDIUM" },
    status: { type: String, enum: ["PENDING", "APPLIED", "DISMISSED"], default: "PENDING" }
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("OptimizationRecommendation", optimizationRecommendationSchema);
