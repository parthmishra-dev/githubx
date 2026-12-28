const notificationService = require("../services/notification.service");
const activityFeedService = require("../services/activityFeed.service");
const NotificationPreference = require("../models/notificationPreference.model");

class NotificationController {
  async getNotifications(req, res) {
    try {
      const notifications = await notificationService.getUserNotifications(req.user.id, req.query);
      return res.status(200).json({ success: true, notifications });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async markRead(req, res) {
    try {
      const notification = await notificationService.markAsRead(req.params.notificationId, req.user.id);
      return res.status(200).json({ success: true, notification });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async markUnread(req, res) {
    try {
      const notification = await notificationService.markAsUnread(req.params.notificationId, req.user.id);
      return res.status(200).json({ success: true, notification });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async markAllRead(req, res) {
    try {
      await notificationService.markAllAsRead(req.user.id);
      return res.status(200).json({ success: true, message: "All notifications marked as read" });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async deleteNotification(req, res) {
    try {
      await notificationService.deleteNotification(req.params.notificationId, req.user.id);
      return res.status(200).json({ success: true, message: "Notification deleted" });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async archiveNotification(req, res) {
    try {
      const notification = await notificationService.archiveNotification(req.params.notificationId, req.user.id);
      return res.status(200).json({ success: true, notification });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async getActivityFeed(req, res) {
    try {
      const activity = await activityFeedService.getUserActivity(req.user.id);
      return res.status(200).json({ success: true, activity });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async watchRepository(req, res) {
    try {
      const prefs = await notificationService.watchRepository(req.user.id, req.params.repositoryId);
      return res.status(200).json({ success: true, preferences: prefs });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async unwatchRepository(req, res) {
    try {
      const prefs = await notificationService.unwatchRepository(req.user.id, req.params.repositoryId);
      return res.status(200).json({ success: true, preferences: prefs });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async getPreferences(req, res) {
    try {
      const prefs = await notificationService.getOrCreatePreferences(req.user.id);
      return res.status(200).json({ success: true, preferences: prefs });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async updatePreferences(req, res) {
    try {
      const prefs = await NotificationPreference.findOneAndUpdate(
        { user: req.user.id },
        req.body,
        { new: true, upsert: true }
      );
      return res.status(200).json({ success: true, preferences: prefs });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }
}

module.exports = new NotificationController();
