const mongoose = require("mongoose");

const incidentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    severity: {
      type: String,
      enum: ["SEV-1", "SEV-2", "SEV-3", "SEV-4"],
      default: "SEV-3"
    },
    status: {
      type: String,
      enum: ["OPEN", "INVESTIGATING", "IDENTIFIED", "MONITORING", "RESOLVED", "CLOSED"],
      default: "OPEN"
    },
    affectedServices: [{ type: String }],
    assignedResponders: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    
    timeline: [
      {
        message: { type: String },
        timestamp: { type: Date, default: Date.now },
        author: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
      }
    ],
    
    resolvedAt: { type: Date }
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Incident", incidentSchema);
