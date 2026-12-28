const mongoose = require("mongoose");

const sprintPlanSchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true,
    },
    sprintId: {
      type: String, // String ID for simulation if no real sprint exists yet
      required: true,
    },
    issues: [
      {
        issueId: { type: String, required: true },
        title: { type: String },
        storyPoints: { type: Number },
        assignee: { type: String },
      },
    ],
    capacity: {
      totalPoints: { type: Number, default: 0 },
      allocatedPoints: { type: Number, default: 0 },
    },
    recommendations: { type: String },
    riskScore: { type: Number, default: 0 },
    deliveryForecast: { type: Date },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("SprintPlan", sprintPlanSchema);
