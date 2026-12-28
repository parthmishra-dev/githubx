class ReviewCommentGenerator {
  generate(
    newCode,
    summary
  ) {
    const comments = [];

    // Detect console.log
    if (
      newCode.includes(
        "console.log"
      )
    ) {
      comments.push({
        type: "warning",
        comment:
          "Remove console.log statements before merging.",
      });
    }

    // Detect eval
    if (
      newCode.includes(
        "eval("
      )
    ) {
      comments.push({
        type: "security",
        comment:
          "Avoid using eval() due to security risks.",
      });
    }

    // Large PR detection
    if (
      summary.totalAdditions >
      20
    ) {
      comments.push({
        type: "info",
        comment:
          "Large PR detected. Consider splitting into smaller PRs.",
      });
    }

    return comments;
  }
}

module.exports =
  new ReviewCommentGenerator();