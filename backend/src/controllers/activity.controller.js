// controllers/activityController.js
const Activity = require("../models/activity.model");
const User = require("../models/user.model");

const getUserActivity = async (req, res) => {
  try {
    const queryUserId = req.query.userId;
    const currentUserId = req.user?.id;
    
    let activities;
    
    if (queryUserId) {
      // If viewing a specific profile, only show their activities
      activities = await Activity.find({ user: queryUserId })
        .populate("user", "username avatar")
        .populate("targetRepo", "name")
        .populate("targetUser", "username")
        .populate("targetIssue", "title")
        .sort({ createdAt: -1 })
        .limit(30);
    } else {
      // Otherwise, show feed of current user + followed users
      const user = await User.findById(currentUserId);
      const followedUsers = user?.followedUsers || [];

      activities = await Activity.find({
        user: { $in: [currentUserId, ...followedUsers] }
      })
        .populate("user", "username avatar")
        .populate("targetRepo", "name")
        .populate("targetUser", "username")
        .populate("targetIssue", "title")
        .sort({ createdAt: -1 })
        .limit(30);
    }

    res.status(200).json({
      success: true,
      activities
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch activity", error: error.message });
  }
};

const getHeatmapActivity = async (req, res) => {
  try {
    const userId = req.params.id;

    const activities = await Activity.find({ user: userId }).select("createdAt actionType").lean();

    const grouped = {};
    activities.forEach(act => {
      const date = act.createdAt.toISOString().split("T")[0];
      if (!grouped[date]) {
        grouped[date] = 0;
      }
      
      if (act.actionType === "LOGIN") {
        if (grouped[date] === 0) grouped[date] = 1; 
      } else if (act.actionType === "SIGNUP") {
        grouped[date] += 2;
      } else if (act.actionType === "FOLLOWED_USER" || act.actionType === "UNFOLLOWED_USER") {
        grouped[date] += 2;
      } else {
        // REPO_CREATED, etc.
        grouped[date] += 4;
      }
    });

    const heatmapData = Object.keys(grouped).map(date => ({
      date,
      count: grouped[date]
    }));

    res.status(200).json({
      success: true,
      heatmapData
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch heatmap data", error: error.message });
  }
};

const getRepositoryActivity = async (req, res) => {
  try {
    const repositoryId = req.params.repositoryId;
    const activities = await Activity.find({ targetRepo: repositoryId })
      .populate("user", "username avatar")
      .populate("targetIssue", "title")
      .sort({ createdAt: -1 })
      .limit(50);

    res.status(200).json({
      success: true,
      activities
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch repository activity", error: error.message });
  }
};

module.exports = { getUserActivity, getHeatmapActivity, getRepositoryActivity };
