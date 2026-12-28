const mongoose = require("mongoose");

const projectForecastSchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true,
    },
    forecastType: {
      type: String, // 'project', 'sprint', 'milestone'
      required: true,
    },
    estimatedCompletion: {
      type: Date,
      required: true,
    },
    confidenceScore: {
      type: Number, // 0 to 100%
      default: 80,
    },
    riskFactors: [{ type: String }],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("ProjectForecast", projectForecastSchema);
