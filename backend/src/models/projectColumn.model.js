const mongoose = require("mongoose");

const projectColumnSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },
    order: {
      type: Number,
      required: true,
    },
    color: {
      type: String,
      default: "#e1e4e8",
    },
    limit: {
      type: Number,
      default: 0, // 0 means no WIP limit
    },
  },
  {
    timestamps: true,
  }
);

projectColumnSchema.index({ project: 1, order: 1 });

module.exports = mongoose.model("ProjectColumn", projectColumnSchema);
