const mongoose = require("mongoose");

const traceSchema = new mongoose.Schema(
  {
    traceId: { type: String, required: true, index: true },
    service: { type: String, required: true },
    operation: { type: String, required: true }, // e.g. "GET /api/users"
    duration: { type: Number, required: true }, // duration in milliseconds
    status: {
      type: String,
      enum: ["OK", "ERROR"],
      default: "OK"
    },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
    timestamp: { type: Date, default: Date.now, index: true }
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Trace", traceSchema);
