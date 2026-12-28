const mongoose = require("mongoose");

const teamSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    description: {
      type: String,
      default: "",
    },
    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
    },
    teamLead: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    // Members are stored in TeamMember collection
    repositories: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Repository",
      },
    ],
    permissions: {
      type: String,
      enum: ["read", "write", "maintain", "admin", "review", "deploy"],
      default: "read",
    },
    parentTeam: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Team",
      default: null,
    },
    subTeams: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Team",
      },
    ],
    visibility: {
      type: String,
      enum: ["public", "private"],
      default: "public",
    },
    analytics: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Analytics",
    },
  },
  {
    timestamps: true,
  }
);

// Ensure a team name is unique within an organization
teamSchema.index({ organization: 1, name: 1 }, { unique: true });

module.exports = mongoose.model("Team", teamSchema);
