const SearchAnalytics = require("../models/searchAnalytics.model");
const SearchHistory = require("../models/searchHistory.model");

class SearchAnalyticsService {
  async recordSearch(userId, query, searchType, filters, resultsReturned) {
    if (!query || query.trim() === "") return;
    
    // Save to user history
    if (userId) {
      await SearchHistory.create({
        user: userId,
        query: query.trim(),
        searchType,
        filters
      });
    }

    // Update global analytics
    const analytics = await SearchAnalytics.findOneAndUpdate(
      { query: query.trim(), searchType },
      { 
        $inc: { count: 1 },
        $set: { lastSearched: new Date(), resultsReturned }
      },
      { upsert: true, new: true }
    );

    return analytics;
  }

  async trackPopularQueries(limit = 10) {
    return await SearchAnalytics.find()
      .sort({ count: -1 })
      .limit(limit);
  }

  async generateSearchAnalytics() {
    const totalSearches = await SearchAnalytics.aggregate([
      { $group: { _id: null, total: { $sum: "$count" } } }
    ]);

    const searchesByType = await SearchAnalytics.aggregate([
      { $group: { _id: "$searchType", count: { $sum: "$count" } } }
    ]);

    const popularQueries = await this.trackPopularQueries(10);

    return {
      totalSearches: totalSearches.length > 0 ? totalSearches[0].total : 0,
      searchesByType,
      popularQueries
    };
  }
}

module.exports = new SearchAnalyticsService();
