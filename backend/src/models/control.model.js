const mongoose = require("mongoose");

const controlSchema = new mongoose.Schema(
  {
    controlId: { type: String, required: true }, // e.g., "CC6.1"
    name: { type: String, required: true },
    category: { type: String, required: true }, // e.g., "Logical Access"
    framework: { type: mongoose.Schema.Types.ObjectId, ref: "ComplianceFramework" },
    status: {
      type: String,
      enum: ["PASSING", "FAILING", "NOT_EVALUATED"],
      default: "NOT_EVALUATED"
    },
    owner: { type: String }
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Control", controlSchema);
