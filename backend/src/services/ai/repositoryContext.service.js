const { getBranchPath } = require("../filesystem.service");
const mergeService = require("../merge.service");

// Models
const Repository = require("../../models/repo.model");
const Branch = require("../../models/branch.model");
const Commit = require("../../models/commit.model");
const Issue = require("../../models/issue.model");
const PullRequest = require("../../models/pullRequest.model");
const Deployment = require("../../models/deployment.model");
const Workflow = require("../../models/workflow.model");

const MAX_CONTEXT_CHARS = 24000; // ~6000 tokens at 4 chars/token

class RepositoryContextService {

  /**
   * Builds a rich context string from the repository for the LLM.
   * Pulls real data from MongoDB and the filesystem.
   * Respects a token budget and prioritizes: metadata > structure > file contents.
   */
  async buildContext(repositoryId, specificFiles = null) {
    const sections = [];

    // ── 1. Repository Metadata (from DB) ──
    try {
      const repo = await Repository.findById(repositoryId)
        .populate("owner", "username email")
        .populate("organization", "name slug")
        .lean();

      if (repo) {
        sections.push(`## Repository Metadata
- Name: ${repo.name}
- Description: ${repo.description || "No description"}
- Visibility: ${repo.visibility}
- Owner: ${repo.ownerType === "organization" ? (repo.organization?.name || "Organization") : (repo.owner?.username || "Unknown")}
- Owner Type: ${repo.ownerType}
- Default Branch: ${repo.defaultBranch || "main"}
- Stars: ${repo.stars?.length || 0}
- Forks: ${repo.forks || 0}
- Open Issues Count: ${repo.issues?.length || 0}
- Created: ${repo.createdAt}
- Last Updated: ${repo.updatedAt}`);

        if (repo.readme) {
          const readmeSnippet = repo.readme.substring(0, 1500);
          sections.push(`## README (truncated)\n${readmeSnippet}`);
        }
      }
    } catch (e) {
      sections.push(`## Repository Metadata\nFailed to load: ${e.message}`);
    }

    // ── 2. Branches ──
    try {
      const branches = await Branch.find({ repository: repositoryId }).select("name").lean();
      if (branches.length > 0) {
        sections.push(`## Branches (${branches.length})\n${branches.map(b => `- ${b.name}`).join("\n")}`);
      }
    } catch (e) { /* skip */ }

    // ── 3. Recent Commits ──
    try {
      const commits = await Commit.find({ repository: repositoryId })
        .sort({ createdAt: -1 })
        .limit(15)
        .populate("author", "username")
        .select("message branch author commitHash createdAt")
        .lean();

      if (commits.length > 0) {
        const commitLines = commits.map(c =>
          `- [${c.commitHash?.slice(0, 7)}] ${c.message} (by ${c.author?.username || "unknown"}, branch: ${c.branch})`
        );
        sections.push(`## Recent Commits (last ${commits.length})\n${commitLines.join("\n")}`);
      }
    } catch (e) { /* skip */ }

    // ── 4. Open Issues ──
    try {
      const issues = await Issue.find({ repository: repositoryId, status: "open" })
        .sort({ createdAt: -1 })
        .limit(15)
        .select("title labels priority status")
        .lean();

      const closedCount = await Issue.countDocuments({ repository: repositoryId, status: "closed" });

      if (issues.length > 0 || closedCount > 0) {
        const issueLines = issues.map(i =>
          `- [${i.status}] ${i.title}${i.priority ? ` (priority: ${i.priority})` : ""}${i.labels?.length ? ` [${i.labels.join(", ")}]` : ""}`
        );
        sections.push(`## Issues (${issues.length} open, ${closedCount} closed)\n${issueLines.join("\n")}`);
      }
    } catch (e) { /* skip */ }

    // ── 5. Pull Requests ──
    try {
      const prs = await PullRequest.find({ repository: repositoryId })
        .sort({ createdAt: -1 })
        .limit(10)
        .populate("author", "username")
        .select("title status sourceBranch targetBranch author")
        .lean();

      if (prs.length > 0) {
        const prLines = prs.map(pr =>
          `- [${pr.status}] ${pr.title} (${pr.sourceBranch} → ${pr.targetBranch}, by ${pr.author?.username || "unknown"})`
        );
        sections.push(`## Pull Requests (recent ${prs.length})\n${prLines.join("\n")}`);
      }
    } catch (e) { /* skip */ }

    // ── 6. Deployments ──
    try {
      const deployments = await Deployment.find({ repository: repositoryId })
        .sort({ createdAt: -1 })
        .limit(5)
        .select("environment status version createdAt")
        .lean();

      if (deployments.length > 0) {
        const depLines = deployments.map(d =>
          `- [${d.status}] ${d.environment || "default"} – v${d.version || "?"} (${d.createdAt})`
        );
        sections.push(`## Recent Deployments\n${depLines.join("\n")}`);
      }
    } catch (e) { /* skip */ }

    // ── 7. Workflows ──
    try {
      const workflows = await Workflow.find({ repository: repositoryId })
        .sort({ createdAt: -1 })
        .limit(5)
        .select("name status trigger lastRunAt")
        .lean();

      if (workflows.length > 0) {
        const wfLines = workflows.map(w =>
          `- [${w.status}] ${w.name} (trigger: ${w.trigger || "manual"})`
        );
        sections.push(`## CI/CD Workflows\n${wfLines.join("\n")}`);
      }
    } catch (e) { /* skip */ }

    // ── 8. Folder Structure (from filesystem) ──
    let allFiles = [];
    try {
      const repoPath = getBranchPath(repositoryId, "main");
      allFiles = await mergeService.getAllFiles(repoPath);
      const folderStructure = allFiles.map(f => f.path).join("\n");
      sections.push(`## File Tree\n${folderStructure}`);
    } catch (e) {
      sections.push("## File Tree\nRepository is empty or uninitialized.");
    }

    // ── 9. Key File Contents ──
    // Prioritize: package.json, config files, entry points, then other files
    const priorityPatterns = [
      /package\.json$/i,
      /\.env\.example$/i,
      /tsconfig\.json$/i,
      /webpack\.config/i,
      /vite\.config/i,
      /app\.(js|ts|jsx|tsx)$/i,
      /index\.(js|ts|jsx|tsx)$/i,
      /server\.(js|ts)$/i,
      /main\.(js|ts|jsx|tsx)$/i,
    ];

    const filesToInclude = specificFiles
      ? allFiles.filter(f => specificFiles.includes(f.path))
      : allFiles;

    // Sort: priority files first
    const sorted = [...filesToInclude].sort((a, b) => {
      const aPriority = priorityPatterns.findIndex(p => p.test(a.path));
      const bPriority = priorityPatterns.findIndex(p => p.test(b.path));
      if (aPriority !== -1 && bPriority === -1) return -1;
      if (aPriority === -1 && bPriority !== -1) return 1;
      if (aPriority !== -1 && bPriority !== -1) return aPriority - bPriority;
      return 0;
    });

    let currentLength = sections.join("\n\n").length;
    const fileContentSections = [];

    for (const file of sorted) {
      if (typeof file.content !== "string" || file.content.trim() === "") continue;
      const fileBlock = `### ${file.path}\n\`\`\`\n${file.content}\n\`\`\``;
      if (currentLength + fileBlock.length > MAX_CONTEXT_CHARS) break;
      fileContentSections.push(fileBlock);
      currentLength += fileBlock.length + 4;
    }

    if (fileContentSections.length > 0) {
      sections.push(`## File Contents (${fileContentSections.length} files)\n${fileContentSections.join("\n\n")}`);
    }

    return sections.join("\n\n");
  }

  /**
   * Builds a focused context for File AI operations.
   * Includes the target file, sibling files list, and project dependencies.
   */
  async buildFileContext(repositoryId, filePath, fileContent) {
    const sections = [];

    // Target file
    sections.push(`## Target File: ${filePath}\n\`\`\`\n${fileContent}\n\`\`\``);

    // Get project dependencies from package.json or similar
    try {
      const repoPath = getBranchPath(repositoryId, "main");
      const allFiles = await mergeService.getAllFiles(repoPath);

      // Sibling files (same directory)
      const dir = filePath.includes("/") ? filePath.substring(0, filePath.lastIndexOf("/")) : "";
      const siblings = allFiles
        .filter(f => {
          const fDir = f.path.includes("/") ? f.path.substring(0, f.path.lastIndexOf("/")) : "";
          return fDir === dir && f.path !== filePath;
        })
        .map(f => f.path);

      if (siblings.length > 0) {
        sections.push(`## Sibling Files (same directory)\n${siblings.join("\n")}`);
      }

      // Extract imports/requires from the file to identify related files
      const importPatterns = [
        /require\(["']([^"']+)["']\)/g,
        /from\s+["']([^"']+)["']/g,
        /import\s+["']([^"']+)["']/g,
      ];
      const imports = new Set();
      for (const pattern of importPatterns) {
        let match;
        while ((match = pattern.exec(fileContent)) !== null) {
          imports.add(match[1]);
        }
      }
      if (imports.size > 0) {
        sections.push(`## Imports/Dependencies Referenced\n${[...imports].join("\n")}`);
      }

      // Include package.json deps if exists
      const pkgFile = allFiles.find(f => f.path === "package.json" || f.path.endsWith("/package.json"));
      if (pkgFile && typeof pkgFile.content === "string") {
        try {
          const pkg = JSON.parse(pkgFile.content);
          const deps = Object.keys(pkg.dependencies || {}).join(", ");
          const devDeps = Object.keys(pkg.devDependencies || {}).join(", ");
          sections.push(`## Project Dependencies\n- Dependencies: ${deps || "none"}\n- DevDependencies: ${devDeps || "none"}`);
        } catch (e) { /* skip */ }
      }

      // Include related files content (files that are imported)
      const relatedFiles = allFiles.filter(f => {
        return [...imports].some(imp => f.path.includes(imp.replace(/^\.\//, "").replace(/^\.\.\//, "")));
      });
      let charBudget = 4000;
      for (const rf of relatedFiles.slice(0, 3)) {
        if (typeof rf.content === "string" && rf.content.length < charBudget) {
          sections.push(`## Related File: ${rf.path}\n\`\`\`\n${rf.content}\n\`\`\``);
          charBudget -= rf.content.length;
        }
      }

    } catch (e) {
      // Filesystem not available, just use the file content we have
    }

    return sections.join("\n\n");
  }
}

module.exports = new RepositoryContextService();
