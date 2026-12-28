const Notification = require("../models/notification.model");
const NotificationPreference = require("../models/notificationPreference.model");
const realtimeService = require("./realtime.service");

class NotificationService {
  async getOrCreatePreferences(userId) {
    let prefs = await NotificationPreference.findOne({ user: userId });
    if (!prefs) {
      prefs = await NotificationPreference.create({ user: userId });
    }
    return prefs;
  }

  async createNotification(data) {
    try {
      const { recipient, type } = data;
      const prefs = await this.getOrCreatePreferences(recipient);
      
      // Basic preference filtering logic based on notification type prefixes
      if (type.startsWith("PR_") && !prefs.prNotifications) return null;
      if (type.startsWith("ISSUE_") && !prefs.issueNotifications) return null;
      if (type.startsWith("WORKFLOW_") && !prefs.workflowNotifications) return null;
      if (type.startsWith("DEPLOYMENT_") && !prefs.deploymentNotifications) return null;
      if ((type.startsWith("TEAM_") || type.startsWith("MEMBER_")) && !prefs.teamNotifications) return null;
      if (type === "SECURITY_ALERT" && !prefs.securityAlerts) return null;

      const notification = await Notification.create(data);

      // Emit realtime event
      realtimeService.io?.to(`user:${recipient}`).emit("notification:new", notification);

      return notification;
    } catch (error) {
      console.error("Failed to create notification:", error);
      return null; // Fire and forget safety
    }
  }

  async markAsRead(notificationId, userId) {
    const notification = await Notification.findOneAndUpdate(
      { _id: notificationId, recipient: userId },
      { read: true },
      { new: true }
    );
    if (notification) {
      realtimeService.io?.to(`user:${userId}`).emit("notification:read", notification);
    }
    return notification;
  }

  async markAsUnread(notificationId, userId) {
    const notification = await Notification.findOneAndUpdate(
      { _id: notificationId, recipient: userId },
      { read: false },
      { new: true }
    );
    return notification;
  }

  async markAllAsRead(userId) {
    await Notification.updateMany({ recipient: userId, read: false }, { read: true });
    realtimeService.io?.to(`user:${userId}`).emit("notification:read-all", {});
    return { success: true };
  }

  async deleteNotification(notificationId, userId) {
    const notification = await Notification.findOneAndDelete({ _id: notificationId, recipient: userId });
    if (notification) {
      realtimeService.io?.to(`user:${userId}`).emit("notification:deleted", { _id: notificationId });
    }
    return { success: true };
  }

  async archiveNotification(notificationId, userId) {
    const notification = await Notification.findOneAndUpdate(
      { _id: notificationId, recipient: userId },
      { archived: true },
      { new: true }
    );
    return notification;
  }

  async getUserNotifications(userId, query = {}) {
    const { read, archived = false, limit = 50, page = 1 } = query;
    const filter = { recipient: userId, archived: archived === "true" || archived === true };
    if (read !== undefined) filter.read = read === "true" || read === true;

    return await Notification.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));
  }

  async watchRepository(userId, repositoryId) {
    const prefs = await this.getOrCreatePreferences(userId);
    if (!prefs.watchedRepositories.includes(repositoryId)) {
      prefs.watchedRepositories.push(repositoryId);
      await prefs.save();
    }
    return prefs;
  }

  async unwatchRepository(userId, repositoryId) {
    const prefs = await this.getOrCreatePreferences(userId);
    prefs.watchedRepositories = prefs.watchedRepositories.filter(id => id.toString() !== repositoryId.toString());
    await prefs.save();
    return prefs;
  }
}

module.exports = new NotificationService();
