const Issue = require("../models/issue.model");
const IssueComment = require("../models/issueComment.model");
require("../models/user.model");
require("../models/label.model");
require("../models/pullRequest.model");
require("../models/repo.model");
const realtimeService = require("./realtime.service");
const mongoose = require("mongoose");
const Activity = require("../models/activity.model");
const Repository = require("../models/repo.model");

class IssueService {
  async createIssue(data, reporterId) {
    const issue = await Issue.create({
      ...data,
      reporter: reporterId,
      status: "open",
    });

    realtimeService.io?.to(`repository:${issue.repository}`).emit("issue:created", issue);

    const repository = await Repository.findById(issue.repository).select("name organization owner");
    await Activity.create({
      user: reporterId,
      actionType: "ISSUE_CREATED",
      targetIssue: issue._id,
      targetRepo: issue.repository,
      metadata: {
        issueTitle: issue.title,
        repoName: repository?.name,
        organizationId: repository?.organization || undefined,
      },
    });
    
    try {
      const activityFeedService = require("./activityFeed.service");
      const mentionService = require("./mention.service");
      
      await activityFeedService.createActivity({
        user: reporterId,
        eventType: "ISSUE_CREATED",
        entityType: "Issue",
        entityId: issue._id,
        repository: issue.repository,
        metadata: { title: issue.title }
      });
      
      const notificationService = require("./notification.service");
      const recipients = new Set();
      if (repository && repository.owner) recipients.add(repository.owner.toString());
      if (reporterId) recipients.add(reporterId.toString());
      
      require('fs').appendFileSync('hook_debug.txt', 'Recipients size: ' + recipients.size + ' contents: ' + Array.from(recipients).join(',') + '\n');

      for (const rec of recipients) {
        require('fs').appendFileSync('hook_debug.txt', 'Attempting to notify: ' + rec + '\n');
        const n = await notificationService.createNotification({
          recipient: rec,
          sender: reporterId,
          type: "ISSUE_CREATED",
          title: "New Issue Created",
          message: `Issue "${issue.title}" was created.`,
          metadata: { entityId: issue._id, entityType: "Issue" }
        });
        require('fs').appendFileSync('hook_debug.txt', 'Notification created: ' + (n ? n._id : 'null') + '\n');
      }

      await mentionService.detectMentionsAndNotify(issue.description, reporterId, {
        contextType: "Issue",
        entityId: issue._id,
        entityType: "Issue"
      });
    } catch (e) {
      console.error("Issue hook error:", e);
      require('fs').appendFileSync('hook_error.txt', e.stack + '\n');
    }
    
    return issue;
  }

  async getIssueById(issueId) {
    const issue = await Issue.findById(issueId)
      .populate("reporter", "username email")
      .populate("assignees", "username email")
      .populate("labels")
      .populate("linkedPullRequests", "title status");
    
    if (!issue) throw new Error("Issue not found");
    return issue;
  }

  async getRepositoryIssues(repositoryId) {
    return await Issue.find({ repository: repositoryId })
      .populate("reporter", "username email")
      .populate("assignees", "username email")
      .populate("labels")
      .sort({ createdAt: -1 });
  }

  async getAllIssues(userId) {
    return await Issue.find({
      $or: [
        { reporter: userId },
        { assignees: userId }
      ]
    })
      .populate("repository", "name")
      .populate("reporter", "username email")
      .populate("assignees", "username email")
      .populate("labels")
      .sort({ createdAt: -1 });
  }

  async updateIssue(issueId, updates) {
    const issue = await Issue.findByIdAndUpdate(issueId, updates, { new: true });
    if (!issue) throw new Error("Issue not found");

    realtimeService.io?.to(`repository:${issue.repository}`).emit("issue:updated", issue);
    return issue;
  }

  async deleteIssue(issueId) {
    const issue = await Issue.findById(issueId);
    if (!issue) throw new Error("Issue not found");

    const ProjectCard = require("../models/projectCard.model");

    await Promise.all([
      IssueComment.deleteMany({ issue: issueId }),
      ProjectCard.updateMany({ issue: issueId }, { $unset: { issue: "" } }),
      Repository.updateMany({ issues: issueId }, { $pull: { issues: issueId } }),
    ]);

    await Issue.findByIdAndDelete(issueId);
    realtimeService.io?.to(`repository:${issue.repository}`).emit("issue:deleted", { issueId });

    return true;
  }

  async assignIssue(issueId, userId) {
    const issue = await Issue.findById(issueId);
    if (!issue) throw new Error("Issue not found");

    if (!issue.assignees.includes(userId)) {
      issue.assignees.push(userId);
      await issue.save();
    }

    realtimeService.io?.to(`repository:${issue.repository}`).emit("issue:assigned", { issueId, assignee: userId });
    
    try {
      const notificationService = require("./notification.service");
      await notificationService.createNotification({
        recipient: userId,
        sender: null,
        type: "ISSUE_ASSIGNED",
        title: "Assigned to Issue",
        message: `You were assigned to issue "${issue.title}"`,
        metadata: { entityId: issue._id, entityType: "Issue" }
      });
    } catch (e) {
      console.error("Issue assign hook error:", e);
    }
    
    return issue;
  }

  async changeStatus(issueId, status) {
    const issue = await Issue.findById(issueId);
    if (!issue) throw new Error("Issue not found");

    issue.status = status;
    await issue.save();

    realtimeService.io?.to(`repository:${issue.repository}`).emit("issue:updated", issue);
    return issue;
  }

  async closeIssue(issueId) {
    const issue = await Issue.findById(issueId);
    if (!issue) throw new Error("Issue not found");

    issue.status = "closed";
    await issue.save();

    realtimeService.io?.to(`repository:${issue.repository}`).emit("issue:closed", { issueId });
    
    try {
      const activityFeedService = require("./activityFeed.service");
      await activityFeedService.createActivity({
        user: issue.reporter, // using reporter as proxy for closer since we don't pass userId here
        eventType: "ISSUE_CLOSED",
        entityType: "Issue",
        entityId: issue._id,
        repository: issue.repository,
        metadata: { title: issue.title }
      });
      
      const repositoryKnowledgeService = require("./repositoryKnowledge.service");
      await repositoryKnowledgeService.refreshRepositoryKnowledge(issue.repository);
    } catch (e) {
      console.error("Issue close hook error:", e);
    }
    
    return issue;
  }

  async reopenIssue(issueId) {
    const issue = await Issue.findById(issueId);
    if (!issue) throw new Error("Issue not found");

    issue.status = "open";
    await issue.save();

    realtimeService.io?.to(`repository:${issue.repository}`).emit("issue:reopened", { issueId });
    return issue;
  }

  async linkPullRequest(issueId, pullRequestId) {
    const issue = await Issue.findById(issueId);
    if (!issue) throw new Error("Issue not found");

    if (!issue.linkedPullRequests.includes(pullRequestId)) {
      issue.linkedPullRequests.push(pullRequestId);
      await issue.save();
    }

    realtimeService.io?.to(`repository:${issue.repository}`).emit("issue:updated", issue);
    return issue;
  }

  async linkCommit(issueId, commitId) {
    const issue = await Issue.findById(issueId);
    if (!issue) throw new Error("Issue not found");

    if (!issue.linkedCommits.includes(commitId)) {
      issue.linkedCommits.push(commitId);
      await issue.save();
    }

    realtimeService.io?.to(`repository:${issue.repository}`).emit("issue:updated", issue);
    return issue;
  }

  async toggleLabel(issueId, labelName, userId) {
    const issue = await Issue.findById(issueId);
    if (!issue) throw new Error("Issue not found");

    const Label = mongoose.model("Label");
    let labelDoc = await Label.findOne({ name: labelName, repository: issue.repository });
    
    if (!labelDoc) {
      labelDoc = await Label.create({
        name: labelName,
        repository: issue.repository,
        createdBy: userId,
        color: "#" + Math.floor(Math.random()*16777215).toString(16) // Random color if new
      });
    }

    const labelIdStr = labelDoc._id.toString();
    const existingIndex = issue.labels.findIndex(id => id.toString() === labelIdStr);

    if (existingIndex > -1) {
      issue.labels.splice(existingIndex, 1);
    } else {
      issue.labels.push(labelDoc._id);
    }

    await issue.save();
    
    realtimeService.io?.to(`repository:${issue.repository}`).emit("issue:updated", issue);
    
    return this.getIssueById(issueId);
  }
}

module.exports = new IssueService();
