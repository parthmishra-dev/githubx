const mongoose = require("mongoose");

const securityMetricSchema = new mongoose.Schema(
  {
    repository: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Repository",
      required: true,
      index: true,
    },
    authenticationScore: { type: Number, default: 100 },
    authorizationScore: { type: Number, default: 100 },
    dependencyScore: { type: Number, default: 100 },
    infrastructureScore: { type: Number, default: 100 },
    complianceScore: { type: Number, default: 100 },
    overallScore: { type: Number, default: 100 },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("SecurityMetric", securityMetricSchema);
