// models/repoModel.js

const mongoose = require("mongoose");

const repositorySchema =
  new mongoose.Schema(
    {
      name: {
        type: String,
        required: true,
        trim: true,
      },

      description: {
        type: String,
        default: "",
      },

      readme: {
        type: String,
        default: "",
      },

      content: [
        {
          path: String,
          content: String,
          type: {
            type: String,
            enum: ["file", "dir"],
            default: "file",
          },
        },
      ],

      defaultBranch: {
        type: String,
        default: "main",
      },

      currentBranch: {
        type: String,
        default: "main",
      },

      visibility: {
        type: String,
        enum: [
          "public",
          "private",
        ],
        default:
          "public",
      },

      owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        // No longer strictly required if ownerType is organization, but kept for legacy
      },

      organization: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Organization",
      },

      ownerType: {
        type: String,
        enum: ["user", "organization"],
        default: "user",
      },

      stars: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
        },
      ],

      teams: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Team",
        },
      ],

      reviewerTeams: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Team",
        },
      ],

      branchProtectionRules: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Permission", // Pointer to permission documents defining branch policies
        },
      ],

      requiredReviewers: {
        type: Number,
        default: 0,
      },

      workflowRestrictions: {
        type: Boolean,
        default: false,
      },

      deploymentRestrictions: {
        type: Boolean,
        default: false,
      },

      forks: {
        type: Number,
        default: 0,
      },

      issues: [
        {
          type:
            mongoose.Schema
              .Types
              .ObjectId,
          ref: "Issue",
        },
      ],
    },
    {
      timestamps: true,
    }
  );

/* one repo name per owner/organization */
repositorySchema.index(
  {
    owner: 1,
    organization: 1,
    name: 1,
  },
  {
    unique: true,
  }
);

/* text index for searching */
repositorySchema.index({
  name: "text",
  description: "text"
}, {
  weights: {
    name: 10,
    description: 5
  },
  name: "repo_text_index"
});

// Add Database Stabilization Indexes
repositorySchema.index({ owner: 1 });
repositorySchema.index({ organization: 1 });
repositorySchema.index({ visibility: 1 });

module.exports =
  mongoose.model(
    "Repository",
    repositorySchema
  );