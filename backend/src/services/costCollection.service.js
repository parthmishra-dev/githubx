const CostRecord = require("../models/costRecord.model");
const realtimeService = require("./realtime.service");
const Repo = require("../models/repo.model");
const AiUsage = require("../models/aiUsage.model");
const Workflow = require("../models/workflow.model");
const Deployment = require("../models/deployment.model");

class CostCollectionService {
  async collectCosts() {
    // Stub: Simulate ingesting billing data from AWS/Kubecost
    const mockRecord = await CostRecord.create({
      resourceType: "KUBERNETES_CLUSTER",
      resourceId: "cluster-us-east-1",
      cost: 450.25,
      period: "DAILY",
      metadata: { provider: "AWS", region: "us-east-1" }
    });

    realtimeService.io?.emit("cost-record-created", { recordId: mockRecord._id });
    return mockRecord;
  }

  async getCostOverview() {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // 1. Storage Cost: Based on Repositories
    // We'll estimate $0.10 per repository per month
    const repoCount = await Repo.countDocuments();
    const storageCost = repoCount * 0.10;

    // 2. AI Usage Cost: Based on real token tracking
    // We'll estimate $0.002 per 1000 tokens
    const aiUsageRecords = await AiUsage.find({ createdAt: { $gte: startOfMonth } });
    const totalTokens = aiUsageRecords.reduce((acc, curr) => acc + (curr.totalTokens || 0), 0);
    const aiUsageCost = (totalTokens / 1000) * 0.002;

    // 3. Compute/Builds Cost: Based on Workflow runs
    // We'll estimate $0.05 per workflow run
    const workflowCount = await Workflow.countDocuments({ createdAt: { $gte: startOfMonth } });
    const buildsCost = workflowCount * 0.05;

    // 4. Deployments Cost
    // We'll estimate $0.20 per deployment
    let deploymentsCount = 0;
    try {
      deploymentsCount = await Deployment.countDocuments({ createdAt: { $gte: startOfMonth } });
    } catch (e) {
      // Ignore if model isn't populated
    }
    const deploymentsCost = deploymentsCount * 0.20;

    // Base costs for things we don't track accurately yet
    const baseComputeCost = 150.00; 
    const baseDatabaseCost = 80.00;
    const baseNetworkCost = 45.00;

    const totalSpendMTD = storageCost + aiUsageCost + buildsCost + deploymentsCost + baseComputeCost + baseDatabaseCost + baseNetworkCost;

    // Generate daily trends mapping actual MTD cost
    const dailyCosts = [];
    
    // Spread the total cost across the last 15 days roughly
    for (let i = 14; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      
      // We'll just distribute the real values to simulate daily burn rate
      dailyCosts.push({
        date: date.toISOString().split('T')[0],
        compute: baseComputeCost / 30,
        database: baseDatabaseCost / 30,
        storage: storageCost / 30,
        deployments: deploymentsCost / 30,
        builds: buildsCost / 30,
        aiUsage: aiUsageCost / 30,
        network: baseNetworkCost / 30,
      });
    }

    return {
      totalSpendMTD,
      computeCost: baseComputeCost,
      databaseCost: baseDatabaseCost,
      storageCost,
      deploymentsCost,
      buildsCost,
      aiUsageCost,
      networkCost: baseNetworkCost,
      currency: "USD",
      dailyCosts
    };
  }
}

module.exports = new CostCollectionService();
