const Repo = require("../models/repo.model");
const Issue = require("../models/issue.model");
const PullRequest = require("../models/pullRequest.model");
const Commit = require("../models/commit.model");
const Branch = require("../models/branch.model");
const User = require("../models/user.model");
const Organization = require("../models/organization.model");
const Team = require("../models/team.model");
const Project = require("../models/project.model");
const codeSearchService = require("./codeSearch.service");
const searchAnalyticsService = require("./searchAnalytics.service");

class SearchService {
  async globalSearch(query, userId = null) {
    // Run all searches in parallel
    const [
      repositories,
      issues,
      pullRequests,
      users,
      code
    ] = await Promise.all([
      this.repositorySearch(query, {}, false),
      this.issueSearch(query, {}, false),
      this.pullRequestSearch(query, {}, false),
      this.userSearch(query, false),
      codeSearchService.searchCode(query)
    ]);

    const totalResults = repositories.length + issues.length + pullRequests.length + users.length + code.length;

    // Track analytics
    await searchAnalyticsService.recordSearch(userId, query, "global", {}, totalResults);

    return {
      repositories,
      issues,
      pullRequests,
      users,
      code,
      totalResults
    };
  }

  async repositorySearch(query, filters = {}, track = true, userId = null) {
    const filter = { ...filters };
    if (query) {
      filter.$text = { $search: query };
    }
    
    // Default limit 50
    const results = await Repo.find(filter, query ? { score: { $meta: "textScore" } } : {})
      .sort(query ? { score: { $meta: "textScore" } } : { createdAt: -1 })
      .limit(50)
      .populate("owner", "username");

    if (track) await searchAnalyticsService.recordSearch(userId, query, "repository", filters, results.length);
    return results;
  }

  async issueSearch(query, filters = {}, track = true, userId = null) {
    const filter = { ...filters };
    if (query) {
      filter.$text = { $search: query };
    }

    const results = await Issue.find(filter, query ? { score: { $meta: "textScore" } } : {})
      .sort(query ? { score: { $meta: "textScore" } } : { createdAt: -1 })
      .limit(50)
      .populate("repository", "name owner")
      .populate("reporter", "username");

    if (track) await searchAnalyticsService.recordSearch(userId, query, "issue", filters, results.length);
    return results;
  }

  async pullRequestSearch(query, filters = {}, track = true, userId = null) {
    const filter = { ...filters };
    if (query) {
      filter.$text = { $search: query };
    }

    const results = await PullRequest.find(filter, query ? { score: { $meta: "textScore" } } : {})
      .sort(query ? { score: { $meta: "textScore" } } : { createdAt: -1 })
      .limit(50)
      .populate("repository", "name")
      .populate("author", "username");

    if (track) await searchAnalyticsService.recordSearch(userId, query, "pullrequest", filters, results.length);
    return results;
  }

  async commitSearch(query, filters = {}, track = true, userId = null) {
    const filter = { ...filters };
    if (query) {
      filter.message = { $regex: query, $options: "i" };
    }
    const results = await Commit.find(filter)
      .sort({ createdAt: -1 })
      .limit(50)
      .populate("author", "username");

    if (track) await searchAnalyticsService.recordSearch(userId, query, "commit", filters, results.length);
    return results;
  }

  async branchSearch(query, filters = {}, track = true, userId = null) {
    const filter = { ...filters };
    if (query) {
      filter.name = { $regex: query, $options: "i" };
    }
    const results = await Branch.find(filter)
      .limit(50)
      .populate("repository", "name");

    if (track) await searchAnalyticsService.recordSearch(userId, query, "branch", filters, results.length);
    return results;
  }

  async projectSearch(query, filters = {}, track = true, userId = null) {
    const filter = { ...filters };
    if (query) {
      filter.name = { $regex: query, $options: "i" };
    }
    const results = await Project.find(filter).limit(50);
    if (track) await searchAnalyticsService.recordSearch(userId, query, "project", filters, results.length);
    return results;
  }

  async teamSearch(query, filters = {}, track = true, userId = null) {
    const filter = { ...filters };
    if (query) {
      filter.name = { $regex: query, $options: "i" };
    }
    const results = await Team.find(filter).limit(50);
    if (track) await searchAnalyticsService.recordSearch(userId, query, "team", filters, results.length);
    return results;
  }

  async organizationSearch(query, filters = {}, track = true, userId = null) {
    const filter = { ...filters };
    if (query) {
      filter.name = { $regex: query, $options: "i" };
    }
    const results = await Organization.find(filter).limit(50);
    if (track) await searchAnalyticsService.recordSearch(userId, query, "organization", filters, results.length);
    return results;
  }

  async userSearch(query, track = true, userId = null) {
    const filter = {};
    if (query) {
      filter.$or = [
        { username: { $regex: query, $options: "i" } },
        { email: { $regex: query, $options: "i" } }
      ];
    }
    const results = await User.find(filter).select("-password").limit(50);
    if (track) await searchAnalyticsService.recordSearch(userId, query, "user", {}, results.length);
    return results;
  }
}

module.exports = new SearchService();
