const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    pullRequestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PullRequest",
      required: true,
    }
  },
  { timestamps: true }
);

commentSchema.index({ pullRequestId: 1, createdAt: 1 });

module.exports = mongoose.model("Comment", commentSchema);
