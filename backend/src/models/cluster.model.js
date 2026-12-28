const mongoose = require("mongoose");

const clusterSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true }, // e.g. "prod-cluster-east"
    provider: { type: String, enum: ["AWS", "GCP", "AZURE", "BARE_METAL"], default: "AWS" },
    
    nodes: [{ type: mongoose.Schema.Types.ObjectId, ref: "Node" }],
    
    status: {
      type: String,
      enum: ["PROVISIONING", "ACTIVE", "DEGRADED", "ERROR"],
      default: "ACTIVE"
    },
    
    healthScore: { type: Number, default: 100 } // 0-100 aggregated node/pod health
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Cluster", clusterSchema);
