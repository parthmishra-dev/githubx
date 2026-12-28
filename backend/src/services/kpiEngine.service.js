const EnterpriseKPI = require("../models/enterpriseKPI.model");

class KPIEngineService {
  async getKPIReport() {
    let kpis = await EnterpriseKPI.find();
    if (kpis.length === 0) {
      kpis = [
        await EnterpriseKPI.create({ category: "ENGINEERING", metric: "Deployment Frequency", value: "4.5/day", trend: "UP" }),
        await EnterpriseKPI.create({ category: "FINANCIAL", metric: "Cost per Deployment", value: "$42.50", trend: "DOWN" }),
        await EnterpriseKPI.create({ category: "SECURITY", metric: "Mean Time to Remediate (MTTR)", value: "2 hours", trend: "DOWN" })
      ];
    }
    return kpis;
  }
}

module.exports = new KPIEngineService();
