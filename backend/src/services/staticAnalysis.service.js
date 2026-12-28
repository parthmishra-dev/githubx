class StaticAnalysisService {
  /**
   * Performs lightweight static analysis using Regex/heuristics before sending to Gemini.
   */
  async analyzeFile(fileName, fileContent) {
    const findings = [];
    const lines = fileContent.split('\n');

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const lineNumber = i + 1;

      // Check for assignment in conditional (e.g. if (a = b))
      if (line.match(/if\s*\([^=]*[^=!<>]=[^=>]/) && !line.includes('==') && !line.includes('!=')) {
        findings.push({
          file: fileName,
          lineNumber,
          category: "logic",
          severity: "high",
          explanation: "Possible assignment in conditional statement. Did you mean '==='?"
        });
      }

      // Check for non-strict equality
      if (line.match(/[^!=]==[^=]/) && !line.includes('===') && !line.match(/eslint-disable/)) {
        findings.push({
          file: fileName,
          lineNumber,
          category: "maintainability",
          severity: "medium",
          explanation: "Expected '===' and instead saw '=='. Use strict equality."
        });
      }

      // Check for console.log
      if (line.match(/console\.(log|debug|info)\(/)) {
        findings.push({
          file: fileName,
          lineNumber,
          category: "maintainability",
          severity: "low",
          explanation: "console statement left in code."
        });
      }

      // Check for TODOs
      if (line.match(/\/\/\s*TODO:/i)) {
        findings.push({
          file: fileName,
          lineNumber,
          category: "technical-debt",
          severity: "low",
          explanation: "Unresolved TODO comment."
        });
      }
    }

    return findings;
  }
}

module.exports = new StaticAnalysisService();
