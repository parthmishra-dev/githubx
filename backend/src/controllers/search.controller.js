const searchService = require("../services/search.service");
const codeSearchService = require("../services/codeSearch.service");
const searchAnalyticsService = require("../services/searchAnalytics.service");

class SearchController {
  async globalSearch(req, res) {
    try {
      const { q } = req.query;
      const userId = req.user ? req.user.id : null;
      const results = await searchService.globalSearch(q, userId);
      return res.status(200).json({ success: true, ...results });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async repositorySearch(req, res) {
    try {
      const { q, ...filters } = req.query;
      const userId = req.user ? req.user.id : null;
      const results = await searchService.repositorySearch(q, filters, true, userId);
      return res.status(200).json({ success: true, repositories: results });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async codeSearch(req, res) {
    try {
      const { q, repositoryId } = req.query;
      const userId = req.user ? req.user.id : null;
      const results = await codeSearchService.searchCode(q, repositoryId);
      await searchAnalyticsService.recordSearch(userId, q, "code", { repositoryId }, results.length);
      return res.status(200).json({ success: true, code: results });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async fileSearch(req, res) {
    try {
      const { q, repositoryId } = req.query;
      const userId = req.user ? req.user.id : null;
      const results = await codeSearchService.searchFiles(q, repositoryId);
      await searchAnalyticsService.recordSearch(userId, q, "file", { repositoryId }, results.length);
      return res.status(200).json({ success: true, files: results });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async commitSearch(req, res) {
    try {
      const { q, ...filters } = req.query;
      const userId = req.user ? req.user.id : null;
      const results = await searchService.commitSearch(q, filters, true, userId);
      return res.status(200).json({ success: true, commits: results });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async branchSearch(req, res) {
    try {
      const { q, ...filters } = req.query;
      const userId = req.user ? req.user.id : null;
      const results = await searchService.branchSearch(q, filters, true, userId);
      return res.status(200).json({ success: true, branches: results });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async pullRequestSearch(req, res) {
    try {
      const { q, ...filters } = req.query;
      const userId = req.user ? req.user.id : null;
      const results = await searchService.pullRequestSearch(q, filters, true, userId);
      return res.status(200).json({ success: true, pullRequests: results });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async issueSearch(req, res) {
    try {
      const { q, ...filters } = req.query;
      const userId = req.user ? req.user.id : null;
      const results = await searchService.issueSearch(q, filters, true, userId);
      return res.status(200).json({ success: true, issues: results });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async projectSearch(req, res) {
    try {
      const { q, ...filters } = req.query;
      const userId = req.user ? req.user.id : null;
      const results = await searchService.projectSearch(q, filters, true, userId);
      return res.status(200).json({ success: true, projects: results });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async teamSearch(req, res) {
    try {
      const { q, ...filters } = req.query;
      const userId = req.user ? req.user.id : null;
      const results = await searchService.teamSearch(q, filters, true, userId);
      return res.status(200).json({ success: true, teams: results });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async organizationSearch(req, res) {
    try {
      const { q, ...filters } = req.query;
      const userId = req.user ? req.user.id : null;
      const results = await searchService.organizationSearch(q, filters, true, userId);
      return res.status(200).json({ success: true, organizations: results });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async userSearch(req, res) {
    try {
      const { q } = req.query;
      const userId = req.user ? req.user.id : null;
      const results = await searchService.userSearch(q, true, userId);
      return res.status(200).json({ success: true, users: results });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async searchSuggestions(req, res) {
    try {
      const limit = 5;
      const popular = await searchAnalyticsService.trackPopularQueries(limit);
      return res.status(200).json({ success: true, suggestions: popular.map(p => p.query) });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async searchAnalytics(req, res) {
    try {
      const analytics = await searchAnalyticsService.generateSearchAnalytics();
      return res.status(200).json({ success: true, analytics });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }
}

module.exports = new SearchController();
