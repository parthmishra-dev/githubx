// controllers/userController.js

const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const User = require("../models/user.model");
const Activity = require("../models/activity.model");
const Notification = require("../models/notification.model");

/* ---------------------------------- */
/* TOKEN GENERATOR */
/* ---------------------------------- */
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET_KEY, {
    expiresIn: "7d",
  });
};

/* ---------------------------------- */
/* SIGNUP */
/* ---------------------------------- */
const signup = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    const emailRegex = /\S+@\S+\.\S+/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Invalid email format",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters long",
      });
    }

    const existingUser = await User.findOne({
      $or: [{ username }, { email }],
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Username or Email already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      username,
      email,
      password: hashedPassword,
    });

    const token = generateToken(user._id);

    await Activity.create({
      user: user._id,
      actionType: "SIGNUP",
    });

    res.status(201).json({
      success: true,
      message: "Account created successfully",
      token,
      userId: user._id,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Signup failed",
      error: error.message,
    });
  }
};

/* ---------------------------------- */
/* LOGIN */
/* ---------------------------------- */
const login = async (req, res) => {
  try {
    const { username, email, password } = req.body;
    const identifier = username || email;

    if (!identifier || !password) {
      return res.status(400).json({
        success: false,
        message: "Username/Email and Password required",
      });
    }

    const user = await User.findOne({
      $or: [{ username: identifier }, { email: identifier }],
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    const token = generateToken(user._id);

    await Activity.create({
      user: user._id,
      actionType: "LOGIN",
      metadata: { ip: req.ip }
    });

    res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      userId: user._id,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Login failed",
      error: error.message,
    });
  }
};

/* ---------------------------------- */
/* GET ALL USERS */
/* ---------------------------------- */
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password").lean();

    res.status(200).json({
      success: true,
      users,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch users",
    });
  }
};

/* ---------------------------------- */
/* GET PROFILE */
/* ---------------------------------- */
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select("-password")
      .populate("repositories")
      .populate("starredRepos");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const followersCount = await User.countDocuments({ followedUsers: user._id });
    
    // Calculate total stars received across all repositories
    const totalStars = user.repositories.reduce((acc, repo) => acc + (repo.stars?.length || 0), 0);

    const userObj = user.toObject();
    userObj.followersCount = followersCount;
    userObj.followingCount = user.followedUsers.length;
    userObj.totalStarsReceived = totalStars;

    res.status(200).json({
      success: true,
      user: userObj,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch profile",
    });
  }
};

/* ---------------------------------- */
/* UPDATE PROFILE */
/* ---------------------------------- */
const updateUserProfile = async (req, res) => {
  try {
    const {
      username,
      email,
      password,
      bio,
      avatar,
      location,
      website,
    } = req.body;

    const updateData = {};

    if (username) updateData.username = username;
    if (email) updateData.email = email;
    if (bio !== undefined) updateData.bio = bio;
    if (avatar !== undefined) updateData.avatar = avatar;
    if (location !== undefined) updateData.location = location;
    if (website !== undefined) updateData.website = website;

    if (password) {
      updateData.password = await bcrypt.hash(password, 10);
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    ).select("-password");

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Update failed",
    });
  }
};

/* ---------------------------------- */
/* DELETE PROFILE */
/* ---------------------------------- */
const deleteUserProfile = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Profile deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Delete failed",
    });
  }
};

/* ---------------------------------- */
/* FOLLOW / UNFOLLOW USER */
/* ---------------------------------- */
const toggleFollowUser = async (req, res) => {
  try {
    const currentUserId = req.user.id;
    const targetUserId = req.params.id;

    if (currentUserId === targetUserId) {
      return res.status(400).json({
        success: false,
        message: "You cannot follow yourself",
      });
    }

    const currentUser = await User.findById(currentUserId);
    const targetUser = await User.findById(targetUserId);

    if (!currentUser || !targetUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const alreadyFollowing =
      currentUser.followedUsers.some((id) => id.toString() === targetUserId.toString());

    if (alreadyFollowing) {
      currentUser.followedUsers =
        currentUser.followedUsers.filter(
          (id) => id.toString() !== targetUserId
        );

      await currentUser.save();

      await Activity.create({
        user: currentUserId,
        actionType: "UNFOLLOWED_USER",
        targetUser: targetUserId,
      });

      return res.status(200).json({
        success: true,
        message: "Unfollowed user",
      });
    }

    currentUser.followedUsers.push(targetUserId);

    await currentUser.save();

    await Activity.create({
      user: currentUserId,
      actionType: "FOLLOWED_USER",
      targetUser: targetUserId,
      metadata: { targetUsername: targetUser.username }
    });

    const notification = await Notification.create({
      recipient: targetUserId,
      sender: currentUserId,
      type: "FOLLOW",
      title: "New Follower",
      message: `${currentUser.username} started following you.`,
      link: `/profile/${currentUserId}`,
    });

    if (req.io) {
      req.io.to(targetUserId).emit("newNotification", notification);
    }

    res.status(200).json({
      success: true,
      message: "Followed user",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Follow action failed",
    });
  }
};


/* ---------------------------------- */
/* GET FOLLOWERS COUNT */
/* ---------------------------------- */
const getFollowersCount = async (req, res) => {
  try {
    const userId = req.params.id;

    const followers = await User.countDocuments({
      followedUsers: userId,
    });

    const user = await User.findById(userId);

    res.status(200).json({
      success: true,
      followers,
      following:
        user.followedUsers.length,
    });
  } catch {
    res.status(500).json({
      success: false,
      message: "Failed",
    });
  }
};

/* ---------------------------------- */
/* GET SOCIAL LISTS */
/* ---------------------------------- */
const getUserSocialStats = async (req, res) => {
  try {
    const userId = req.params.id;

    // Users followed by this user
    const user = await User.findById(userId).populate("followedUsers", "username avatar bio").lean();
    
    // Users following this user
    const followers = await User.find({ followedUsers: userId }).select("username avatar bio").lean();

    res.status(200).json({
      success: true,
      following: user.followedUsers,
      followers: followers
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch social stats",
    });
  }
};

/* ---------------------------------- */
/* GET CURRENT USER (by JWT)         */
/* ---------------------------------- */
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .select("-password")
      .populate("repositories")
      .populate("starredRepos")
      .lean();

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const followersCount = await User.countDocuments({ followedUsers: user._id });
    const totalStars = (user.repositories || []).reduce((acc, repo) => acc + (repo.stars?.length || 0), 0);

    user.followersCount = followersCount;
    user.followingCount = (user.followedUsers || []).length;
    user.totalStarsReceived = totalStars;

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch current user",
    });
  }
};

module.exports = {
  signup,
  login,
  getMe,
  getAllUsers,
  getUserProfile,
  updateUserProfile,
  deleteUserProfile,
  toggleFollowUser,
  getFollowersCount,
  getUserSocialStats,
};
