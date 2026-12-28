const mongoose = require("mongoose");

const kubernetesDeploymentSchema = new mongoose.Schema(
  {
    cluster: { type: mongoose.Schema.Types.ObjectId, ref: "Cluster", required: true, index: true },
    namespace: { type: String, default: "default" },
    deploymentName: { type: String, required: true },
    
    replicas: { type: Number, default: 1 },
    
    status: {
      type: String,
      enum: ["CREATING", "SCALING", "RUNNING", "FAILED", "TERMINATING"],
      default: "CREATING"
    }
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate deployment names in the same namespace per cluster
kubernetesDeploymentSchema.index({ cluster: 1, namespace: 1, deploymentName: 1 }, { unique: true });

module.exports = mongoose.model("KubernetesDeployment", kubernetesDeploymentSchema);
