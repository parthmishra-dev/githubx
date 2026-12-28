class ReliabilityAnalyticsService {
  async generateReliabilityReport() {
    return {
      mttd: "3m 45s",
      mttr: "12m 30s",
      availability: "99.98%",
      incidentsLast30Days: 4
    };
  }
}

module.exports = new ReliabilityAnalyticsService();
