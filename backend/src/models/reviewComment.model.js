const mongoose = require("mongoose");

const reviewCommentSchema = new mongoose.Schema(
  {
    pullRequest: { type: mongoose.Schema.Types.ObjectId, ref: "PullRequest", required: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    body: { type: String, required: true },
    filePath: { type: String },
    lineNumber: { type: Number },
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.ReviewComment || mongoose.model("ReviewComment", reviewCommentSchema);
