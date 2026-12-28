const mongoose = require("mongoose");

const productivityMetricSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
    team: { type: String, index: true },
    repository: { type: mongoose.Schema.Types.ObjectId, ref: "Repository", index: true },
    
    velocity: { type: Number, default: 0 }, // Story points / PRs merged per week
    throughput: { type: Number, default: 0 }, // Deployments or issues resolved
    reviewRate: { type: Number, default: 0 }, // PR reviews completed per week
    issueResolutionRate: { type: Number, default: 0 }, // Bugs closed vs Bugs opened
    
    date: { type: Date, default: Date.now }
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("ProductivityMetric", productivityMetricSchema);
