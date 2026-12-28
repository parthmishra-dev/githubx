const { getMetrics } = require("../middleware/metrics");

class MetricsController {
  getApiMetrics(req, res) {
    const metrics = getMetrics();
    return res.status(200).json({ success: true, metrics });
  }
}

module.exports = new MetricsController();
