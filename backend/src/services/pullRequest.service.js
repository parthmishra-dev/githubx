const PullRequest = require("../models/pullRequest.model");
const Comment = require("../models/comment.model");
const Review = require("../models/review.model");
const conflictService = require("./conflict.service");
const mergeService = require("./merge.service");
const commitService = require("../git-engine/commit.service");
const Branch = require("../models/branch.model");
const Repository = require("../models/repo.model");
const realtimeService = require("./realtime.service");
const Activity = require("../models/activity.model");

class PullRequestService {
  async createPullRequest(data) {
    const { repository, title, description, sourceBranch, targetBranch, author } = data;

    // Validate branches exist
    const repoExists = await Repository.findById(repository);
    if (!repoExists) throw new Error("Repository not found");

    const srcBranch = await Branch.findOne({ repository, name: sourceBranch });
    const tgtBranch = await Branch.findOne({ repository, name: targetBranch });
    if (!srcBranch || !tgtBranch) {
      throw new Error("Source or target branch does not exist");
    }

    // Attempt to parse CODEOWNERS
    let reviewers = [];
    try {
      const filesystemService = require("./filesystem.service");
      const User = require("../models/user.model");
      const codeOwnersContent = await filesystemService.readFile({ repoId: repository, branch: "main", filePath: ".github/CODEOWNERS" });
      
      const lines = codeOwnersContent.split("\n");
      const ownerUsernames = new Set();
      
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith("#")) continue;
        const parts = trimmed.split(/\s+/);
        if (parts.length > 1) {
          // just grabbing all owners for simplicity in this implementation
          for (let i = 1; i < parts.length; i++) {
            if (parts[i].startsWith("@")) {
              ownerUsernames.add(parts[i].substring(1));
            }
          }
        }
      }

      for (const username of ownerUsernames) {
        const user = await User.findOne({ username });
        if (user && user._id.toString() !== author.toString()) {
          reviewers.push(user._id);
        }
      }
    } catch(e) {}

    // Check conflicts
    const { hasConflicts } = await conflictService.detectConflicts(repository, sourceBranch, targetBranch);
    const mergeStatus = hasConflicts ? "conflict" : "clean";

    // Create PR
    const pr = await PullRequest.create({
      repository,
      title,
      description,
      sourceBranch,
      targetBranch,
      author,
      reviewers,
      mergeStatus,
      status: "OPEN",
      timeline: [{ action: "created", user: author, createdAt: new Date() }]
    });

    const createdPr = await pr.save();

    await Activity.create({
      user: author,
      actionType: "PULL_REQUEST_CREATED",
      targetRepo: repository,
      metadata: {
        title,
        pullRequestId: createdPr._id,
        organizationId: repoExists.organization || undefined,
      },
    });

    realtimeService.emitPullRequestUpdate(repository, createdPr._id, "create", createdPr);

    try {
      const auditService = require("./audit.service");
      await auditService.createAuditLog({
        eventType: "PR_CREATED",
        entityType: "PullRequest",
        entityId: createdPr._id,
        user: author,
        repository: repository,
        metadata: { title, sourceBranch, targetBranch }
      });

      // Notification hook
      const notificationService = require("./notification.service");
      const activityFeedService = require("./activityFeed.service");
      const mentionService = require("./mention.service");

      await activityFeedService.createActivity({
        user: author,
        eventType: "PR_CREATED",
        entityType: "PullRequest",
        entityId: createdPr._id,
        repository: repository,
        metadata: { title }
      });
      
      const recipients = new Set();
      if (repoExists && repoExists.owner) recipients.add(repoExists.owner.toString());
      if (author) recipients.add(author.toString());

      for (const rec of recipients) {
        await notificationService.createNotification({
          recipient: rec,
          sender: author,
          type: "PR_CREATED",
          title: "New Pull Request",
          message: `Pull Request "${title}" was created.`,
          metadata: { entityId: createdPr._id, entityType: "PullRequest" }
        });
      }

      // Mention detection in PR description
      await mentionService.detectMentionsAndNotify(description, author, {
        contextType: "Pull Request",
        entityId: createdPr._id,
        entityType: "PullRequest"
      });

      // Trigger CI/CD Workflows for PR
      const workflowService = require("./workflow.service");
      workflowService.detectAndTriggerWorkflows(repository, sourceBranch, "pull_request", author).catch(err => console.error("Workflow PR trigger error:", err));

      // Trigger AI PR Review
      const reviewService = require("./review.service");
      reviewService.reviewPullRequest(createdPr._id).catch(err => console.error("AI PR Review error:", err));

      // Notify repository watchers
      // In a full implementation, we'd query repo watchers here
    } catch (e) {
      console.error("PR hook error:", e);
    }

    return createdPr;
  }

  async getRepositoryPRs(repositoryId) {
    return await PullRequest.find({ repository: repositoryId })
      .populate("author", "username email")
      .populate("reviewers", "username email")
      .sort({ createdAt: -1 });
  }

  async getPullRequestById(prId) {
    const pr = await PullRequest.findById(prId)
      .populate("author", "username email")
      .populate("reviewers", "username email")
      .populate("mergedBy", "username email")
      .populate("timeline.user", "username email")
      .lean();
    
    if (!pr) throw new Error("Pull Request not found");

    const comments = await Comment.find({ pullRequestId: prId })
      .populate("author", "username email")
      .sort({ createdAt: 1 })
      .lean();

    const reviews = await Review.find({ pullRequest: prId })
      .populate("reviewer", "username email")
      .sort({ createdAt: 1 })
      .lean();

    pr.comments = comments;
    pr.reviews = reviews;

    return pr;
  }

  async submitReview(prId, userId, decision, commentText) {
    const pr = await PullRequest.findById(prId);
    if (!pr) throw new Error("Pull Request not found");
    if (pr.status !== "OPEN") throw new Error("Pull Request is not open");

    // Enforce valid decisions
    if (!["APPROVED", "CHANGES_REQUESTED", "COMMENTED"].includes(decision)) {
      throw new Error("Invalid review decision");
    }

    // Create the review
    const review = await Review.create({
      reviewer: userId,
      pullRequest: prId,
      repository: pr.repository,
      decision,
      comment: commentText,
      createdByAI: false
    });

    // If approved, update PR status if it was CHANGES_REQUESTED
    if (decision === "APPROVED") {
      pr.timeline.push({ action: "approved", user: userId, createdAt: new Date() });
      if (pr.status === "CHANGES_REQUESTED") pr.status = "OPEN";
    } else if (decision === "CHANGES_REQUESTED") {
      pr.status = "CHANGES_REQUESTED";
      pr.timeline.push({ action: "changes_requested", user: userId, createdAt: new Date() });
    } else {
      pr.timeline.push({ action: "reviewed", user: userId, createdAt: new Date() });
    }

    await pr.save();
    realtimeService.emitPullRequestUpdate(pr.repository, pr._id, "review", pr);

    try {
      const activityFeedService = require("./activityFeed.service");
      await activityFeedService.createActivity({
        user: userId,
        eventType: "PR_REVIEWED",
        entityType: "PullRequest",
        entityId: pr._id,
        repository: pr.repository,
        metadata: { title: pr.title, decision }
      });
      
      const notificationService = require("./notification.service");
      if (pr.author.toString() !== userId.toString()) {
        await notificationService.createNotification({
          recipient: pr.author,
          sender: userId,
          type: "PR_REVIEWED",
          title: "New Pull Request Review",
          message: `Your pull request "${pr.title}" was reviewed (${decision})`,
          metadata: { entityId: pr._id, entityType: "PullRequest" }
        });
      }
    } catch (e) {
      console.error("PR review hook error:", e);
    }

    return review;
  }

  async addComment(prId, userId, content) {
    const pr = await PullRequest.findById(prId);
    if (!pr) throw new Error("Pull Request not found");

    const comment = await Comment.create({
      author: userId,
      pullRequestId: prId,
      content
    });

    pr.timeline.push({ action: "commented", user: userId, createdAt: new Date() });
    await pr.save();
    
    realtimeService.emitPullRequestUpdate(pr.repository, pr._id, "comment", pr);
    
    try {
      const mentionService = require("./mention.service");
      await mentionService.detectMentionsAndNotify(content, userId, {
        contextType: "Pull Request Comment",
        entityId: pr._id,
        entityType: "PullRequest"
      });
      
      const notificationService = require("./notification.service");
      const recipients = new Set();
      
      if (pr.author && pr.author.toString() !== userId.toString()) {
        recipients.add(pr.author.toString());
      }
      
      if (Array.isArray(pr.reviewers)) {
        pr.reviewers.forEach(rev => {
          if (rev && rev.toString() !== userId.toString()) {
            recipients.add(rev.toString());
          }
        });
      }
      
      for (const recipient of recipients) {
        await notificationService.createNotification({
          recipient,
          sender: userId,
          type: "PR_COMMENT",
          title: "New Comment on Pull Request",
          message: `A new comment was added to pull request "${pr.title}".`,
          metadata: { entityId: pr._id, entityType: "PullRequest" }
        });
      }
    } catch (e) {
      console.error("PR comment hook error:", e);
    }
    
    return comment;
  }

  async mergePullRequest(prId, userId) {
    const pr = await PullRequest.findById(prId);
    if (!pr) throw new Error("Pull Request not found");
    if (pr.status !== "OPEN" && pr.status !== "APPROVED") throw new Error("Pull Request must be open or approved to merge");

    // Enforce Enterprise RBAC Policies
    const rbacService = require("./rbac.service");
    await rbacService.validatePullRequestApproval(pr, pr.repository);

    // Re-check conflicts right before merge
    const { hasConflicts } = await conflictService.detectConflicts(pr.repository, pr.sourceBranch, pr.targetBranch);
    
    if (hasConflicts) {
      pr.mergeStatus = "conflict";
      await pr.save();
      throw new Error("Merge conflicts detected");
    }

    // Execute merge
    const result = await mergeService.executeMerge(pr.repository, pr.sourceBranch, pr.targetBranch, userId);
    
    // Update commit with PR reference
    const commitId = result.commit._id;
    const Commit = require("../models/commit.model");
    await Commit.findByIdAndUpdate(commitId, { pullRequest: pr._id });

    // Update PR state
    pr.status = "MERGED";
    pr.mergeStatus = "clean";
    pr.mergedBy = userId;
    pr.mergedAt = new Date();
    pr.timeline.push({ action: "merged", user: userId, createdAt: new Date() });
    await pr.save();

    // Trigger Issue Auto-Close Workflow
    const issueWorkflowService = require("./issueWorkflow.service");
    await issueWorkflowService.detectLinkedPRs(pr);

    realtimeService.emitPullRequestUpdate(pr.repository, pr._id, "merge", pr);

    try {
      const auditService = require("./audit.service");
      await auditService.createAuditLog({
        eventType: "PR_MERGED",
        entityType: "PullRequest",
        entityId: pr._id,
        user: userId,
        repository: pr.repository,
        metadata: { title: pr.title }
      });

      const activityFeedService = require("./activityFeed.service");
      await activityFeedService.createActivity({
        user: userId,
        eventType: "PR_MERGED",
        entityType: "PullRequest",
        entityId: pr._id,
        repository: pr.repository,
        metadata: { title: pr.title }
      });
      
      const repositoryKnowledgeService = require("./repositoryKnowledge.service");
      await repositoryKnowledgeService.refreshRepositoryKnowledge(pr.repository);
      
      const notificationService = require("./notification.service");
      await notificationService.createNotification({
        recipient: pr.author,
        sender: userId,
        type: "PR_MERGED",
        title: "Pull Request Merged",
        message: `Your pull request "${pr.title}" was merged`,
        metadata: { entityId: pr._id, entityType: "PullRequest" }
      });

    } catch (e) {
      console.error("PR hook error:", e);
    }

    return pr;
  }

  async closePullRequest(prId, userId) {
    const pr = await PullRequest.findById(prId);
    if (!pr) throw new Error("Pull Request not found");
    if (pr.status === "CLOSED" || pr.status === "MERGED") throw new Error("Pull Request cannot be closed");

    pr.status = "CLOSED";
    pr.closedAt = new Date();
    pr.timeline.push({ action: "closed", user: userId, createdAt: new Date() });
    await pr.save();
    realtimeService.emitPullRequestUpdate(pr.repository, pr._id, "close", pr);
    return pr;
  }

  async reopenPullRequest(prId, userId) {
    const pr = await PullRequest.findById(prId);
    if (!pr) throw new Error("Pull Request not found");
    if (pr.status !== "CLOSED") throw new Error("Pull Request is not closed");

    pr.status = "OPEN";
    pr.closedAt = null;
    pr.timeline.push({ action: "reopened", user: userId, createdAt: new Date() });
    await pr.save();
    realtimeService.emitPullRequestUpdate(pr.repository, pr._id, "reopen", pr);
    return pr;
  }
}

module.exports = new PullRequestService();
