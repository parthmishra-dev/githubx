const Activity = require("../models/activity.model");

class ActivityService {
  async logActivity({ user, actionType, targetRepo, targetUser, targetIssue, metadata }) {
    try {
      const activity = await Activity.create({
        user,
        actionType,
        targetRepo,
        targetUser,
        targetIssue,
        metadata
      });
      return activity;
    } catch (error) {
      console.error("Failed to log activity:", error);
    }
  }
}

module.exports = new ActivityService();
