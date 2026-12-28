const mongoose = require("mongoose");

const notificationPreferenceSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    prNotifications: {
      type: Boolean,
      default: true,
    },
    issueNotifications: {
      type: Boolean,
      default: true,
    },
    workflowNotifications: {
      type: Boolean,
      default: true,
    },
    deploymentNotifications: {
      type: Boolean,
      default: true,
    },
    teamNotifications: {
      type: Boolean,
      default: true,
    },
    organizationNotifications: {
      type: Boolean,
      default: true,
    },
    securityAlerts: {
      type: Boolean,
      default: true,
    },
    emailNotifications: {
      type: Boolean,
      default: false,
    },
    watchedRepositories: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Repository",
      }
    ]
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("NotificationPreference", notificationPreferenceSchema);
