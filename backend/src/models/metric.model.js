const mongoose = require("mongoose");

const metricSchema = new mongoose.Schema(
  {
    service: { type: String, required: true, index: true },
    metricName: { type: String, required: true }, // e.g. "http_request_duration_ms"
    metricValue: { type: Number, required: true },
    tags: { type: Map, of: String, default: {} }, // e.g. { endpoint: "/api/users", method: "GET" }
    timestamp: { type: Date, default: Date.now, index: true }
  },
  {
    timestamps: true,
  }
);

// Mongoose doesn't have an explicit TimeSeries collection by default, but indexing is sufficient for this simulation
metricSchema.index({ service: 1, metricName: 1, timestamp: -1 });

module.exports = mongoose.model("Metric", metricSchema);
