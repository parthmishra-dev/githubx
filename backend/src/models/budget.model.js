const mongoose = require("mongoose");

const budgetSchema = new mongoose.Schema(
  {
    scope: { type: String, required: true }, // e.g., "TEAM", "PROJECT", "ORGANIZATION"
    scopeId: { type: String, required: true }, // e.g., Team ID
    budgetAmount: { type: Number, required: true },
    spentAmount: { type: Number, default: 0 },
    remainingAmount: { type: Number, default: function() { return this.budgetAmount; } },
    status: {
      type: String,
      enum: ["HEALTHY", "WARNING", "EXCEEDED"],
      default: "HEALTHY"
    }
  },
  {
    timestamps: true,
  }
);

// Pre-save hook to calculate remaining and status
budgetSchema.pre('save', function() {
  this.remainingAmount = this.budgetAmount - this.spentAmount;
  if (this.spentAmount >= this.budgetAmount) {
    this.status = "EXCEEDED";
  } else if (this.spentAmount >= this.budgetAmount * 0.8) {
    this.status = "WARNING";
  } else {
    this.status = "HEALTHY";
  }
});

module.exports = mongoose.model("Budget", budgetSchema);
