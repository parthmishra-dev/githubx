const mongoose = require("mongoose");

const alertRuleSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    metric: {
      type: String,
      required: true, // e.g., "CPU", "Memory", "ErrorRate", "ResponseTime"
    },
    condition: {
      type: String,
      required: true, // e.g., ">", "<", "=="
    },
    threshold: {
      type: Number,
      required: true,
    },
    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      required: false,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("AlertRule", alertRuleSchema);
