const BugReport = require("../models/bugReport.model");
const CodeIssue = require("../models/codeIssue.model");
const realtimeService = require("./realtime.service");
const repositoryHealthService = require("./repositoryHealth.service");
const aiService = require("./ai.service");

class BugDetectionService {
  async scanRepository(repositoryId) {
    realtimeService.io?.to(`repository:${repositoryId}`).emit("bug-scan-started", { repositoryId });

    let allDetected = [];
    try {
        allDetected = await aiService.analyzeRepository(repositoryId, 'bugDetection');
    } catch (e) {
        console.error("AI Bug Detection failed:", e);
        allDetected = [
          { file: "unknown", lineNumber: 1, category: "analysis-failed", severity: "low", explanation: "AI bug scan failed. Check API key and quota." }
        ];
    }
    
    // Clear old issues for this scan type
    await CodeIssue.deleteMany({ repository: repositoryId });

    const codeIssues = [];
    for (const defect of allDetected) {
      const issue = await CodeIssue.create({
        repository: repositoryId,
        file: defect.file || "unknown",
        lineNumber: defect.lineNumber || 1,
        category: defect.category || "general",
        severity: defect.severity || "medium",
        explanation: defect.explanation || "Unknown issue detected.",
      });
      codeIssues.push(issue._id);
    }

    const bugReport = await BugReport.create({
      repository: repositoryId,
      targetType: "repository",
      targetId: repositoryId,
      status: "completed",
      totalIssues: codeIssues.length,
      issues: codeIssues,
    });

    const issuesData = await CodeIssue.find({ _id: { $in: codeIssues } });
    const healthScore = await repositoryHealthService.calculateHealthScores(repositoryId, issuesData);

    realtimeService.io?.to(`repository:${repositoryId}`).emit("bug-scan-completed", { bugReportId: bugReport._id });
    realtimeService.io?.to(`repository:${repositoryId}`).emit("health-score-updated", healthScore);

    return { bugReport, healthScore };
  }
}

module.exports = new BugDetectionService();
