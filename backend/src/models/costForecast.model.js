const mongoose = require("mongoose");

const costForecastSchema = new mongoose.Schema(
  {
    scope: { type: String, required: true }, // e.g., "ORGANIZATION", "PROJECT"
    scopeId: { type: String, required: true },
    forecastPeriod: { type: String, enum: ["NEXT_MONTH", "NEXT_QUARTER", "NEXT_YEAR"], required: true },
    predictedCost: { type: Number, required: true },
    confidenceScore: { type: Number, required: true } // 0-100%
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("CostForecast", costForecastSchema);
