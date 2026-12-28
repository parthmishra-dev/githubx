const PullRequest = require("../models/pullRequest.model");
const Review = require("../models/review.model");
const aiService = require("./ai.service");
const mergeService = require("./merge.service");
const realtimeService = require("./realtime.service");
const { buildReviewPrompt } = require("../utils/prompts/review.prompt");
const Diff = require("diff");
const path = require("path");
const fs = require("fs-extra");
const { getBranchPath } = require("./filesystem.service");

class ReviewService {
  async reviewPullRequest(prId) {
    const pr = await PullRequest.findById(prId);
    if (!pr) throw new Error("Pull Request not found");

    // Emit review started event
    realtimeService.io?.to(pr.repository.toString()).emit("review:started", { prId });

    // Generate diff
    const diffText = await this.generateUnifiedDiff(pr.repository, pr.sourceBranch, pr.targetBranch);
    const modifiedFiles = await this.getModifiedFileList(pr.repository, pr.sourceBranch, pr.targetBranch);

    if (diffText.trim().length === 0) {
      throw new Error("No changes detected in Pull Request to review");
    }

    // Build prompt
    const prompt = buildReviewPrompt(diffText, pr.title, pr.description || "No description provided");

    // Call AI
    const aiOutput = await aiService.generateAIResponse(prompt);

    // Save to DB
    const review = await Review.create({
      pullRequest: pr._id,
      repository: pr.repository,
      summary: aiOutput.summary,
      riskLevel: aiOutput.riskLevel,
      issues: aiOutput.issues,
      suggestions: aiOutput.suggestions,
      reviewedFiles: modifiedFiles,
      aiProvider: process.env.GEMINI_API_KEY ? "gemini" : "mock",
    });

    // Emit completion event
    realtimeService.io?.to(pr.repository.toString()).emit("review:completed", { prId, reviewId: review._id });
    
    try {
      const notificationService = require("./notification.service");
      await notificationService.createNotification({
        recipient: pr.author,
        sender: null,
        type: "AI_ANALYSIS_COMPLETED",
        title: "AI Review Completed",
        message: `AI analysis of your pull request "${pr.title}" is complete.`,
        metadata: { entityId: pr._id, entityType: "PullRequest" }
      });
    } catch (e) {
      console.error("AI review notification hook error:", e);
    }

    return review;
  }

  async generateUnifiedDiff(repoId, sourceBranch, targetBranch) {
    const sourcePath = getBranchPath(repoId, sourceBranch);
    const targetPath = getBranchPath(repoId, targetBranch);
    
    // We only need the files from both branches to diff them
    // mergeService has getAllFiles
    const sourceFiles = await mergeService.getAllFiles(sourcePath);
    const targetFiles = await mergeService.getAllFiles(targetPath);

    const sourceMap = new Map(sourceFiles.map(f => [f.path, f.content]));
    const targetMap = new Map(targetFiles.map(f => [f.path, f.content]));

    let fullDiff = "";

    // Track all unique file paths
    const allPaths = new Set([...sourceMap.keys(), ...targetMap.keys()]);

    for (const filePath of allPaths) {
      const sourceContent = sourceMap.get(filePath) || "";
      const targetContent = targetMap.get(filePath) || "";

      if (sourceContent !== targetContent) {
        const patch = Diff.createPatch(filePath, targetContent, sourceContent, "Target", "Source");
        fullDiff += patch + "\n\n";
      }
    }

    // Truncate if diff is absurdly large to prevent exceeding AI token limits
    if (fullDiff.length > 50000) {
      fullDiff = fullDiff.substring(0, 50000) + "\n\n... [DIFF TRUNCATED FOR AI LIMITS]";
    }

    return fullDiff;
  }

  async getModifiedFileList(repoId, sourceBranch, targetBranch) {
    const { added, modified, deleted } = await mergeService.compareBranches(repoId, sourceBranch, targetBranch);
    return [...added, ...modified, ...deleted];
  }

  async getReviewById(reviewId) {
    return await Review.findById(reviewId).populate("pullRequest");
  }

  async getPullRequestReviews(prId) {
    return await Review.find({ pullRequest: prId }).sort({ createdAt: -1 });
  }

  async regenerateReview(reviewId) {
    const existingReview = await Review.findById(reviewId);
    if (!existingReview) throw new Error("Review not found");

    // Re-run the review
    const newReview = await this.reviewPullRequest(existingReview.pullRequest);
    
    // Optionally delete the old review or keep as history
    await Review.findByIdAndDelete(reviewId);

    return newReview;
  }
}

module.exports = new ReviewService();
