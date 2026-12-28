// models/userModel.js

const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 3,
      maxlength: 20,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },

    password: {
      type: String,
      required: true,
      minlength: 6,
    },

    bio: {
      type: String,
      default: "Passionate developer 🚀",
    },

    avatar: {
      type: String,
      default: "",
    },

    location: {
     type: String,
     default: "",
    },

    website: {
     type: String,
     default: "",
    },

    repositories: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Repository",
      },
    ],

    followedUsers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    starredRepos: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Repository",
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);