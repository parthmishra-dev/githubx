const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    type: {
      type: String,
      enum: [
        "PR_CREATED", "PR_REVIEW_REQUESTED", "PR_REVIEWED", "PR_APPROVED", "PR_MERGED", "PR_CHANGES_REQUESTED", "PR_CLOSED", "PR_COMMENT",
        "ISSUE_CREATED", "ISSUE_ASSIGNED", "ISSUE_COMMENT", "ISSUE_COMMENTED", "ISSUE_CLOSED", "ISSUE_UPDATED", "ISSUE_REOPENED",
        "TEAM_INVITE", "TEAM_UPDATED", "TEAM_CREATED", "MEMBER_ADDED", "MEMBER_REMOVED",
        "REPOSITORY_STAR", "REPOSITORY_FORK", "REPOSITORY_CREATED", "REPOSITORY_ASSIGNED", "PERMISSION_CHANGED",
        "WORKFLOW_STARTED", "WORKFLOW_COMPLETED", "WORKFLOW_FAILED", "WORKFLOW_CANCELLED",
        "DEPLOYMENT_STARTED", "DEPLOYMENT_COMPLETED", "DEPLOYMENT_FAILED", "DEPLOYMENT_ROLLED_BACK",
        "ORGANIZATION_CREATED", "MEMBER_INVITED", "MEMBER_JOINED", "REPOSITORY_ADDED",
        "MENTION", "SECURITY_ALERT", "AUDIT_ALERT", "FOLLOW", "AI_ANALYSIS_COMPLETED", "MERGE_CONFLICT"
      ],
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    message: {
      type: String,
      default: "",
    },
    link: {
      type: String,
      default: "",
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    read: {
      type: Boolean,
      default: false,
    },
    archived: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Optimize querying for unread notifications
notificationSchema.index({ recipient: 1, read: 1, archived: 1 });

module.exports = mongoose.model("Notification", notificationSchema);
