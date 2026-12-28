const mongoose = require("mongoose");

const userFilterSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    query: {
      type: Object, // Stores MongoDB-like query structure or query params: { status: 'open', assignees: ['user1'] }
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    repository: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Repository",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("UserFilter", userFilterSchema);
