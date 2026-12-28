const Budget = require("../models/budget.model");
const realtimeService = require("./realtime.service");

class BudgetService {
  async getBudgetStatus() {
    // Stub
    let budget = await Budget.findOne({ scope: "ORGANIZATION" });
    if (!budget) {
      budget = await Budget.create({
        scope: "ORGANIZATION",
        scopeId: "org-global",
        budgetAmount: 50000,
        spentAmount: 42000
      });
    }

    if (budget.status === "WARNING" || budget.status === "EXCEEDED") {
      realtimeService.io?.emit("budget-threshold-reached", { budgetId: budget._id, status: budget.status });
    }

    return budget;
  }
}

module.exports = new BudgetService();
