const mongoose = require("mongoose");

const nodeSchema = new mongoose.Schema(
  {
    cluster: { type: mongoose.Schema.Types.ObjectId, ref: "Cluster", required: true, index: true },
    hostname: { type: String, required: true }, // e.g. "ip-10-0-1-55.ec2.internal"
    
    capacity: {
      cpuCores: { type: Number, default: 4 },
      memoryGb: { type: Number, default: 16 }
    },
    
    utilization: {
      cpuPercent: { type: Number, default: 0 },
      memoryPercent: { type: Number, default: 0 }
    },

    status: {
      type: String,
      enum: ["READY", "NOT_READY", "SCHEDULING_DISABLED", "OFFLINE"],
      default: "READY"
    }
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Node", nodeSchema);
