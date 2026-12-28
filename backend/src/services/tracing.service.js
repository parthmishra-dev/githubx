const Trace = require("../models/trace.model");

class TracingService {
  async recordTrace(traceId, service, operation, duration, status = "OK", metadata = {}) {
    return await Trace.create({ traceId, service, operation, duration, status, metadata });
  }

  async getTraces(service) {
    return await Trace.find({ service }).sort({ timestamp: -1 }).limit(50);
  }
}

module.exports = new TracingService();
