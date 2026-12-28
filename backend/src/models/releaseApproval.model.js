const mongoose = require("mongoose");

const releaseApprovalSchema = new mongoose.Schema(
  {
    releasePlan: { type: mongoose.Schema.Types.ObjectId, ref: "ReleasePlan", required: true },
    approver: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    approvalType: {
      type: String,
      enum: ["ENGINEERING", "SECURITY", "COMPLIANCE", "MANAGEMENT", "EXECUTIVE"],
      required: true
    },
    status: {
      type: String,
      enum: ["PENDING", "APPROVED", "REJECTED"],
      default: "PENDING"
    },
    comments: { type: String }
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("ReleaseApproval", releaseApprovalSchema);
