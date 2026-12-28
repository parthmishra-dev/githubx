const codeSearchService = require("./codeSearch.service");
const Repository = require("../models/repo.model");
const Issue = require("../models/issue.model");
const PullRequest = require("../models/pullRequest.model");
const Project = require("../models/project.model");

class ContextBuilderService {
  async buildContext(repositoryId) {
    const repo = await Repository.findById(repositoryId);
    if (!repo) throw new Error("Repository not found");

    let contextParts = [];
    contextParts.push(`Repository Name: ${repo.name}`);
    contextParts.push(`Description: ${repo.description}`);
    contextParts.push(`Visibility: ${repo.visibility}`);

    // Fetch repository structure via code search service
    try {
      // Very basic structural snapshot (first ~100 files)
      const files = await codeSearchService.searchCode(repositoryId, ""); 
      const filePaths = files.slice(0, 100).map(f => f.file);
      contextParts.push(`File Structure:\n${filePaths.join("\n")}`);
    } catch (e) {
      contextParts.push(`File Structure: Unable to parse file structure (${e.message})`);
    }

    // Collect Issues summary
    const openIssuesCount = await Issue.countDocuments({ repository: repositoryId, status: "open" });
    const closedIssuesCount = await Issue.countDocuments({ repository: repositoryId, status: "closed" });
    contextParts.push(`Issues: ${openIssuesCount} Open, ${closedIssuesCount} Closed`);

    // Collect PRs summary
    const openPrsCount = await PullRequest.countDocuments({ repository: repositoryId, status: "open" });
    const mergedPrsCount = await PullRequest.countDocuments({ repository: repositoryId, status: "merged" });
    contextParts.push(`Pull Requests: ${openPrsCount} Open, ${mergedPrsCount} Merged`);

    // Collect Projects summary
    const projectsCount = await Project.countDocuments({ repository: repositoryId });
    contextParts.push(`Projects: ${projectsCount} configured`);

    return contextParts.join("\n\n");
  }
}

module.exports = new ContextBuilderService();
