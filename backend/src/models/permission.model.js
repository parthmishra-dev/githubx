const mongoose = require("mongoose");

const branchPolicySchema = new mongoose.Schema({
  branch: {
    type: String,
    required: true,
  },
  protected: {
    type: Boolean,
    default: true,
  },
  requiredApprovals: {
    type: Number,
    default: 1,
  },
  requiredChecks: [
    {
      type: String,
    },
  ],
  restrictDirectPush: {
    type: Boolean,
    default: true,
  },
});

const workflowPolicySchema = new mongoose.Schema({
  canExecute: {
    type: Boolean,
    default: true,
  },
  canEdit: {
    type: Boolean,
    default: false,
  },
  environments: [
    {
      type: String,
    },
  ],
});

const deploymentPolicySchema = new mongoose.Schema({
  production: {
    type: Boolean,
    default: false,
  },
  staging: {
    type: Boolean,
    default: true,
  },
  development: {
    type: Boolean,
    default: true,
  },
});

const permissionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
    },
    team: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Team",
    },
    repository: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Repository",
    },
    permissions: [
      {
        type: String,
        enum: ["read", "write", "maintain", "admin", "review", "merge", "deploy", "workflow", "manage"],
      },
    ],
    branchPolicies: [branchPolicySchema],
    workflowPolicies: workflowPolicySchema,
    deploymentPolicies: deploymentPolicySchema,
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  {
    timestamps: true,
  }
);

// Ensure a user/team has unique permissions document per repository
permissionSchema.index(
  { repository: 1, user: 1, team: 1 },
  { unique: true, sparse: true }
);

module.exports = mongoose.model("Permission", permissionSchema);
