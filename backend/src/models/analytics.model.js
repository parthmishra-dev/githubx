const mongoose = require("mongoose");

const contributorSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  commits: { type: Number, default: 0 },
  pullRequests: { type: Number, default: 0 },
  reviews: { type: Number, default: 0 },
  merges: { type: Number, default: 0 }
});

const workflowMetricsSchema = new mongoose.Schema({
  totalRuns: { type: Number, default: 0 },
  successfulRuns: { type: Number, default: 0 },
  failedRuns: { type: Number, default: 0 },
  averageDuration: { type: Number, default: 0 }
});

const prMetricsSchema = new mongoose.Schema({
  totalPRs: { type: Number, default: 0 },
  mergedPRs: { type: Number, default: 0 },
  rejectedPRs: { type: Number, default: 0 },
  averageMergeTime: { type: Number, default: 0 }
});

const deploymentMetricsSchema = new mongoose.Schema({
  totalDeployments: { type: Number, default: 0 },
  successfulDeployments: { type: Number, default: 0 },
  failedDeployments: { type: Number, default: 0 }
});

const analyticsSchema = new mongoose.Schema(
  {
    repository: { type: mongoose.Schema.Types.ObjectId, ref: "Repository", required: true, unique: true },
    healthScore: { type: Number, default: 100 },
    commits: { type: Number, default: 0 },
    pullRequests: { type: Number, default: 0 },
    workflows: { type: Number, default: 0 },
    deployments: { type: Number, default: 0 },
    
    contributors: [contributorSchema],
    workflowMetrics: { type: workflowMetricsSchema, default: () => ({}) },
    prMetrics: { type: prMetricsSchema, default: () => ({}) },
    deploymentMetrics: { type: deploymentMetricsSchema, default: () => ({}) }
  },
  { timestamps: true }
);

// We should replace any old Analytics model instances to avoid schema collision
delete mongoose.models.Analytics;

module.exports = mongoose.model("Analytics", analyticsSchema);
