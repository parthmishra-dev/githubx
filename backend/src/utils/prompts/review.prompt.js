const buildReviewPrompt = (diff, title, description) => {
  return `
You are an expert Senior Software Engineer and Security Analyst.
Review the following Pull Request diff carefully.

# PR Title: ${title}
# PR Description: ${description}

# Code Changes (Unified Diff):
${diff}

## Task
1. Analyze the changes for bugs, logic errors, and security vulnerabilities.
2. Look for performance bottlenecks (e.g. O(n^2) loops, memory leaks).
3. Look for code smell (duplicated code, long functions, poor naming).
4. Categorize the overall risk of this PR into one of: "LOW", "MEDIUM", "HIGH", "CRITICAL".
5. Provide a short 2-3 sentence summary of what the PR accomplishes and any major concerns.
6. Return your final output STRICTLY as a JSON object, with no markdown formatting around it (do NOT wrap in \`\`\`json).

## JSON Output Format:
{
  "summary": "Short paragraph summarizing the PR...",
  "riskLevel": "LOW",
  "issues": [
    {
      "type": "security",
      "severity": "HIGH",
      "message": "Found dangerous use of eval()...",
      "file": "src/api.js",
      "line": 42
    }
  ],
  "suggestions": [
    {
      "title": "Extract reusable method",
      "description": "Consider extracting the validation logic into its own function to reduce duplication."
    }
  ]
}

## Valid Issue Types:
"bug", "security", "performance", "style", "other"

## Valid Severities:
"LOW", "MEDIUM", "HIGH", "CRITICAL"

Ensure the JSON is perfectly valid and can be passed into JSON.parse() directly.
`;
};

module.exports = { buildReviewPrompt };
