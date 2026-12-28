const ActivityFeed = require("../models/activityFeed.model");
const realtimeService = require("./realtime.service");

class ActivityFeedService {
  async createActivity(data) {
    try {
      const activity = await ActivityFeed.create(data);
      
      // Broadcast activity to the repository context for live feeds
      if (data.repository) {
        realtimeService.io?.to(`repository:${data.repository}`).emit("activity:new", activity);
      } else if (data.organization) {
        realtimeService.io?.to(`organization:${data.organization}`).emit("activity:new", activity);
      }
      
      return activity;
    } catch (error) {
      console.error("Failed to create activity feed event:", error);
      return null;
    }
  }

  async getUserActivity(userId, limit = 50) {
    return await ActivityFeed.find({ user: userId })
      .populate("repository", "name")
      .populate("user", "username")
      .sort({ createdAt: -1 })
      .limit(limit);
  }

  async getRepositoryActivity(repositoryId, limit = 50) {
    return await ActivityFeed.find({ repository: repositoryId })
      .populate("user", "username")
      .sort({ createdAt: -1 })
      .limit(limit);
  }

  async getOrganizationActivity(organizationId, limit = 50) {
    return await ActivityFeed.find({ organization: organizationId })
      .populate("user", "username")
      .populate("repository", "name")
      .sort({ createdAt: -1 })
      .limit(limit);
  }
}

module.exports = new ActivityFeedService();
