const mongoose = require("mongoose");

const workloadSchema = new mongoose.Schema(
  {
    deployment: { type: mongoose.Schema.Types.ObjectId, ref: "KubernetesDeployment", required: true, index: true },
    
    pods: [
      {
        podName: { type: String, required: true },
        status: { type: String, enum: ["PENDING", "RUNNING", "CRASH_LOOP_BACKOFF", "EVICTED"], default: "PENDING" },
        restarts: { type: Number, default: 0 }
      }
    ],
    
    services: [{ type: String }], // Mock associated Kubernetes Services (e.g., ClusterIP)
    
    health: {
      status: { type: String, enum: ["HEALTHY", "DEGRADED", "UNHEALTHY"], default: "HEALTHY" },
      lastChecked: { type: Date, default: Date.now }
    }
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Workload", workloadSchema);
