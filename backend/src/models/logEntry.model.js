const mongoose = require("mongoose");

const logEntrySchema = new mongoose.Schema(
  {
    service: { type: String, required: true, index: true },
    environment: { type: String, default: "production" },
    level: {
      type: String,
      enum: ["INFO", "WARN", "ERROR", "DEBUG", "FATAL"],
      default: "INFO",
      index: true
    },
    message: { type: String, required: true },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
    timestamp: { type: Date, default: Date.now, index: true }
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("LogEntry", logEntrySchema);
