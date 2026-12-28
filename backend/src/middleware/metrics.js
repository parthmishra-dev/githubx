const metrics = {
  totalRequests: 0,
  successfulRequests: 0,
  failedRequests: 0,
  requestTimes: [], // store recent response times (e.g. last 1000)
  endpoints: {}, // e.g. { "/api/repo": { count: 10, avgTime: 120 } }
};

const metricsMiddleware = (req, res, next) => {
  const start = Date.now();
  metrics.totalRequests++;

  const endpoint = req.path;
  if (!metrics.endpoints[endpoint]) {
    metrics.endpoints[endpoint] = { count: 0, totalTime: 0, avgTime: 0 };
  }
  
  metrics.endpoints[endpoint].count++;

  res.on("finish", () => {
    const duration = Date.now() - start;
    
    // Update global times
    metrics.requestTimes.push(duration);
    if (metrics.requestTimes.length > 1000) metrics.requestTimes.shift();

    // Update endpoint times
    metrics.endpoints[endpoint].totalTime += duration;
    metrics.endpoints[endpoint].avgTime = metrics.endpoints[endpoint].totalTime / metrics.endpoints[endpoint].count;

    if (res.statusCode >= 200 && res.statusCode < 400) {
      metrics.successfulRequests++;
    } else {
      metrics.failedRequests++;
    }
  });

  next();
};

const getMetrics = () => {
  return {
    ...metrics,
    avgResponseTime: metrics.requestTimes.length 
      ? (metrics.requestTimes.reduce((a,b) => a+b, 0) / metrics.requestTimes.length).toFixed(2)
      : 0
  };
};

module.exports = {
  metricsMiddleware,
  getMetrics
};
