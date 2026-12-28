// models/activityModel.js
const mongoose = require("mongoose");

const activitySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    actionType: {
      type: String,
      enum: [
        "REPO_CREATED",
        "REPO_UPDATED",
        "REPO_DELETED",
        "REPO_ARCHIVED",
        "ISSUE_CREATED",
        "ISSUE_CLOSED",
        "STARRED_REPO",
        "FOLLOWED_USER",
        "UNFOLLOWED_USER",
        "LOGIN",
        "SIGNUP",
        "PROJECT_CREATED",
        "PROJECT_CARD_CREATED",
        "PROJECT_CARD_MOVED",
        "ORGANIZATION_CREATED",
        "ORGANIZATION_MEMBER_INVITED",
        "ORGANIZATION_MEMBER_JOINED",
        "ORGANIZATION_REPOSITORY_CREATED",
        "PULL_REQUEST_CREATED",
        "PULL_REQUEST_MERGED",
        "TEAM_CREATED",
        "TEAM_MEMBER_ADDED",
        "TEAM_REPOSITORY_ACCESS_GRANTED",
        "PERMISSION_CHANGED",
        "BRANCH_CREATED",
        "COMMIT_PUSHED",
        "FILE_CREATED",
        "FILE_EDITED",
        "FILE_DELETED",
      ],
      required: true,
    },
    targetRepo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Repository",
    },
    targetUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    targetIssue: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Issue",
    },
    metadata: {
      type: Object, 
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Activity", activitySchema);
