const crypto = require('crypto');

/**
 * A simple in-memory LRU-like cache for AI responses.
 * Reduces redundant API calls for exact same prompts (e.g., repeatedly clicking "Scan Architecture").
 */
class AICacheService {
  constructor(maxSize = 100, ttlSeconds = 3600) {
    this.cache = new Map();
    this.maxSize = maxSize;
    this.ttlMs = ttlSeconds * 1000;
  }

  _generateHash(templateName, context, options) {
    const data = JSON.stringify({ templateName, context, options });
    return crypto.createHash('md5').update(data).digest('hex');
  }

  get(templateName, context, options = {}) {
    const key = this._generateHash(templateName, context, options);
    const item = this.cache.get(key);
    
    if (!item) return null;

    if (Date.now() > item.expiry) {
      this.cache.delete(key);
      return null;
    }

    // Move to front (refresh recency)
    this.cache.delete(key);
    this.cache.set(key, item);
    return item.value;
  }

  set(templateName, context, options = {}, value) {
    const key = this._generateHash(templateName, context, options);
    
    if (this.cache.size >= this.maxSize) {
      // Delete the oldest entry (the first item in Map iterator)
      const oldestKey = this.cache.keys().next().value;
      this.cache.delete(oldestKey);
    }

    this.cache.set(key, {
      value,
      expiry: Date.now() + this.ttlMs
    });
  }

  clear() {
    this.cache.clear();
  }
}

module.exports = new AICacheService();
