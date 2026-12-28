const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  type: {
    type: String,
    default: "build"
  },
  status: {
    type: String,
    enum: ["pending", "running", "success", "failed", "cancelled"],
    default: "pending"
  },
  logs: {
    type: [String],
    default: []
  },
  startedAt: Date,
  completedAt: Date
});

const workflowSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    repository: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Repository",
      required: true,
    },
    trigger: {
      type: String,
      required: true, // "push", "pull_request", "manual"
    },
    status: {
      type: String,
      enum: ["pending", "running", "success", "failed", "cancelled"],
      default: "pending",
    },
    jobs: [jobSchema],
    logs: {
      type: [String],
      default: [],
    },
    startedAt: Date,
    completedAt: Date,
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Workflow", workflowSchema);
