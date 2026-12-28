const fs = require("fs");
const path = require("path");
const { exec } = require("child_process");
const util = require("util");
const execAsync = util.promisify(exec);
const Repo = require("../models/repo.model");

class CodeSearchService {
  constructor() {
    this.storagePath = process.env.STORAGE_PATH || path.join(__dirname, "../../storage");
  }

  /**
   * Search source code within a specific repository using `git grep` or `grep`.
   * For our architecture, repos are stored in storagePath.
   */
  async searchCode(query, repositoryId = null) {
    if (!query) return [];

    try {
      // In a real scenario with bare git repos, we'd do:
      // `git grep -n -i "${query}"`
      // Since we store files locally, we can use standard grep or a node walk.
      // For cross-repo, it's very expensive without an indexer like Sourcegraph (Zoekt).
      // We will emulate it by searching the storage directory.
      
      let searchTarget = this.storagePath;
      if (repositoryId) {
        searchTarget = path.join(this.storagePath, repositoryId.toString());
      }
      
      // Safety check: ensure directory exists
      if (!fs.existsSync(searchTarget)) {
        return [];
      }

      // Basic recursive grep (ignoring .git folders)
      // On Windows, grep might not be available, using cross-platform ripgrep if installed,
      // or falling back to git grep if it's a git repo.
      // For this clone, we assume `git grep` inside the repo, or standard recursive search.
      
      // Let's implement a simple node-based search for files to be OS agnostic and safe.
      // In enterprise production, Elasticsearch or Zoekt is used.
      const results = await this._nodeGrep(searchTarget, query);
      
      // Map results to repo context if possible
      return results.map(res => {
        // res.file is absolute, let's make it relative
        const relPath = path.relative(this.storagePath, res.file);
        const parts = relPath.split(path.sep);
        const repoId = parts[0];
        const filePath = parts.slice(1).join("/");
        return {
          repositoryId: repoId,
          file: filePath,
          line: res.line,
          content: res.content
        };
      });

    } catch (error) {
      console.error("Code search failed:", error);
      return [];
    }
  }

  async searchFiles(query, repositoryId = null) {
    // Similar to searchCode but matching filenames
    let searchTarget = this.storagePath;
    if (repositoryId) {
      searchTarget = path.join(this.storagePath, repositoryId.toString());
    }

    if (!fs.existsSync(searchTarget)) return [];

    const results = await this._nodeFindFiles(searchTarget, query);
    return results.map(file => {
      const relPath = path.relative(this.storagePath, file);
      const parts = relPath.split(path.sep);
      return {
        repositoryId: parts[0],
        file: parts.slice(1).join("/")
      };
    });
  }

  // --- Utility functions for cross-platform OS agnostic search ---

  async _nodeGrep(dir, query) {
    const results = [];
    const walk = async (currentDir) => {
      const files = await fs.promises.readdir(currentDir, { withFileTypes: true });
      for (const file of files) {
        if (file.name === ".git" || file.name === "node_modules") continue;
        const fullPath = path.join(currentDir, file.name);
        if (file.isDirectory()) {
          await walk(fullPath);
        } else {
          try {
            const content = await fs.promises.readFile(fullPath, "utf-8");
            const lines = content.split("\n");
            for (let i = 0; i < lines.length; i++) {
              if (lines[i].toLowerCase().includes(query.toLowerCase())) {
                results.push({ file: fullPath, line: i + 1, content: lines[i].trim() });
                if (results.length > 100) return; // Cap results for safety
              }
            }
          } catch (e) { /* ignore binary read errors */ }
        }
      }
    };
    await walk(dir);
    return results;
  }

  async _nodeFindFiles(dir, query) {
    const results = [];
    const walk = async (currentDir) => {
      const files = await fs.promises.readdir(currentDir, { withFileTypes: true });
      for (const file of files) {
        if (file.name === ".git" || file.name === "node_modules") continue;
        const fullPath = path.join(currentDir, file.name);
        if (file.name.toLowerCase().includes(query.toLowerCase())) {
          results.push(fullPath);
          if (results.length > 100) return;
        }
        if (file.isDirectory()) {
          await walk(fullPath);
        }
      }
    };
    await walk(dir);
    return results;
  }
}

module.exports = new CodeSearchService();
