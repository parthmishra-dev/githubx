const getInsightsPrompt = (analytics) => {
  return `You are a Senior DevOps and Engineering Intelligence AI.
  
Analyze the following repository analytics data and return a JSON array containing exactly 3 most important string insights.
Each string must highlight a specific trend, bottleneck, or risk (e.g., "Deployment failures increased by 15%", or "Repository health declining due to failed builds").

Repository Data:
${JSON.stringify(analytics, null, 2)}

Return ONLY a raw JSON array of strings without any formatting, markdown wrappers, or explanations. Example:
["Insight 1", "Insight 2", "Insight 3"]
`;
};

module.exports = { getInsightsPrompt };
