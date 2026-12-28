const Metric = require("../models/metric.model");
const os = require("os");

class MetricsService {
  constructor() {
    this.timeseries = [];
    this.lastUpdate = 0;
    this.initTimeseries();
  }

  initTimeseries() {
    const now = new Date();
    for (let i = 23; i >= 0; i--) {
      const timestamp = new Date(now.getTime() - i * 60 * 60 * 1000);
      this.timeseries.push(this.generateMockDataPoint(timestamp, i));
    }
    this.lastUpdate = now.getTime();
  }

  generateMockDataPoint(timestamp, hourIndex) {
    const baseCpu = 30 + Math.sin(hourIndex / 3) * 20;
    const cpuJitter = Math.random() * 15;
    const cpuUsage = Math.min(100, Math.max(0, baseCpu + cpuJitter)).toFixed(2);
    
    const baseMem = 60 + Math.cos(hourIndex / 4) * 10;
    const memJitter = Math.random() * 5;
    const memUsage = Math.min(100, Math.max(0, baseMem + memJitter)).toFixed(2);
    
    return {
      timestamp: timestamp.toISOString(),
      cpu: parseFloat(cpuUsage),
      memory: parseFloat(memUsage),
    };
  }
  
  getRealDataPoint() {
    const totalMem = os.totalmem();
    const freeMem = os.freemem();
    const memUsage = ((totalMem - freeMem) / totalMem) * 100;
    
    const cpus = os.cpus().length;
    const loadAvg = os.loadavg()[0]; // 1 minute load average
    const cpuUsage = (loadAvg / cpus) * 100;
    
    return {
      timestamp: new Date().toISOString(),
      cpu: parseFloat(cpuUsage.toFixed(2)),
      memory: parseFloat(memUsage.toFixed(2))
    };
  }

  async collectMetric(service, metricName, metricValue, tags = {}) {
    return await Metric.create({ service, metricName, metricValue, tags });
  }

  async getMetrics(service) {
    const now = new Date().getTime();
    // Add a new real point every minute
    if (now - this.lastUpdate > 60000) {
      this.timeseries.shift();
      this.timeseries.push(this.getRealDataPoint());
      this.lastUpdate = now;
    } else {
      // Overwrite the last point with real-time data so the dashboard feels alive
      this.timeseries[this.timeseries.length - 1] = this.getRealDataPoint();
    }
    
    const { getMetrics: getExpressMetrics } = require("../middleware/metrics");
    const realMetrics = getExpressMetrics();

    return {
      timeseries: this.timeseries,
      api: realMetrics
    };
  }
}

module.exports = new MetricsService();
