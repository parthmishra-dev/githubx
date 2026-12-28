const IssueComment = require("../models/issueComment.model");
const Issue = require("../models/issue.model");
const realtimeService = require("../services/realtime.service");

class IssueCommentController {
  async addComment(req, res) {
    try {
      const { issueId } = req.params;
      const { message, text, comment: commentText, attachments } = req.body;
      const actualMessage = message || text || commentText;

      const issue = await Issue.findById(issueId);
      if (!issue) return res.status(404).json({ success: false, message: "Issue not found" });

      const comment = await IssueComment.create({
        issue: issueId,
        author: req.user.id,
        message: actualMessage,
        attachments: attachments || []
      });

      realtimeService.io?.to(`repository:${issue.repository}`).emit("issue:comment-added", { issueId, commentId: comment._id });
      
      try {
        const notificationService = require("../services/notification.service");
        const recipients = new Set();
        
        // As requested by user: explicitly notify the person doing the action
        recipients.add(req.user.id);
        
        if (issue.reporter) {
          recipients.add(issue.reporter.toString());
        }
        
        if (Array.isArray(issue.assignees)) {
          issue.assignees.forEach(assignee => {
            if (assignee) {
              recipients.add(assignee.toString());
            }
          });
        }

        for (const recipient of recipients) {
          await notificationService.createNotification({
            recipient,
            sender: req.user.id,
            type: "ISSUE_COMMENT",
            title: "New Comment on Issue",
            message: `A new comment was added to issue "${issue.title}".`,
            metadata: { entityId: issue._id, entityType: "Issue" }
          });
        }
      } catch (notifyErr) {
        console.error("Issue comment notify error:", notifyErr);
      }
      
      return res.status(201).json({ success: true, comment });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async getComments(req, res) {
    try {
      const comments = await IssueComment.find({ issue: req.params.issueId }).populate("author", "username email");
      return res.status(200).json({ success: true, comments });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async deleteComment(req, res) {
    try {
      const comment = await IssueComment.findById(req.params.commentId);
      if (!comment) return res.status(404).json({ success: false, message: "Comment not found" });
      
      await IssueComment.findByIdAndDelete(req.params.commentId);
      return res.status(200).json({ success: true, message: "Comment deleted" });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }
}

module.exports = new IssueCommentController();
