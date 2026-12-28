const reviewService = require("../services/review.service");

class ReviewController {
  async reviewPullRequest(req, res) {
    try {
      const { prId } = req.params;
      const review = await reviewService.reviewPullRequest(prId);
      return res.status(200).json({ success: true, review });
    } catch (error) {
      console.error("AI Review Generation Error:", error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async analyzePullRequest(req, res) {
    try {
      const prId = req.body.prId || req.body.pullRequestId || req.body.id;
      if (!prId) {
        return res.status(400).json({
          success: false,
          message: "prId is required",
        });
      }

      const review = await reviewService.reviewPullRequest(prId);
      return res.status(200).json({ success: true, review });
    } catch (error) {
      console.error("AI Review Analysis Error:", error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async getReviewById(req, res) {
    try {
      const { reviewId } = req.params;
      const review = await reviewService.getReviewById(reviewId);
      if (!review) return res.status(404).json({ success: false, message: "Review not found" });
      return res.status(200).json({ success: true, review });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async getPullRequestReviews(req, res) {
    try {
      const { prId } = req.params;
      const reviews = await reviewService.getPullRequestReviews(prId);
      return res.status(200).json({ success: true, reviews });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async regenerateReview(req, res) {
    try {
      const { reviewId } = req.params;
      const newReview = await reviewService.regenerateReview(reviewId);
      return res.status(200).json({ success: true, review: newReview });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }
}

module.exports = new ReviewController();
