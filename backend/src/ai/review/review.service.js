const diffService = require(
  "../../git-engine/diff.service"
);

const riskAnalyzer = require(
  "./riskAnalyzer"
);

const reviewCommentGenerator = require(
  "./reviewCommentGenerator"
);

class AIReviewService {
  analyzePullRequest(
    oldCode,
    newCode
  ) {
    // Generate diff
    const diff =
      diffService.generateDiff(
        oldCode,
        newCode
      );

    // Generate summary
    const summary =
      diffService.generateSummary(
        oldCode,
        newCode
      );

    // Risk analysis
    const riskLevel =
      riskAnalyzer.analyze(
        summary
      );

    // AI review comments
    const reviewComments =
      reviewCommentGenerator.generate(
        newCode,
        summary
      );

    // AI summary
    const aiSummary = `
This PR introduces ${summary.totalChanges} code changes
with ${summary.totalAdditions} additions
and ${summary.totalDeletions} deletions.

Risk level is ${riskLevel}.
`;

    return {
      diff,
      summary,
      riskLevel,
      aiSummary,
      reviewComments,
    };
  }
}

module.exports =
  new AIReviewService();