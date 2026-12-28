const BASE_URL = "http://localhost:3000/api";

async function apiCall(endpoint, method = "GET", body = null, headers = {}) {
  const options = {
    method,
    headers: { ...headers, "Content-Type": "application/json" }
  };
  if (body) options.body = JSON.stringify(body);
  try {
    const res = await fetch(`${BASE_URL}${endpoint}`, options);
    const data = await res.json();
    return { status: res.status, data };
  } catch (error) {
    console.error(`API Call failed: ${endpoint}`, error);
    throw error;
  }
}

async function runTests() {
  console.log("🚀 STARTING CLOUD COST INTELLIGENCE PLATFORM TESTS...\n");

  try {
    const u = `finopstest_${Math.floor(Math.random()*10000)}`;
    const userRes = await apiCall("/auth/register", "POST", { username: u, email: `${u}@test.com`, password: "password123" });
    const token = userRes.data.token;
    const auth = { Authorization: `Bearer ${token}` };

    // 1. Cost Overview
    console.log("🧪 TEST 1: FETCH CLOUD COST OVERVIEW");
    const overRes = await apiCall(`/platform/costs/overview`, "GET", null, auth);
    if (overRes.data.success && overRes.data.overview) {
      console.log(`✅ TEST 1 PASSED: Simulated Cost Collection processed. Total Spend: $${overRes.data.overview.totalSpendMTD}`);
    } else {
      console.log("❌ TEST 1 FAILED", overRes.data);
      return;
    }

    // 2. Budgets
    console.log("\n🧪 TEST 2: FETCH GLOBAL BUDGET STATUS");
    const budgetRes = await apiCall(`/platform/costs/budgets`, "GET", null, auth);
    if (budgetRes.data.success) {
      console.log(`✅ TEST 2 PASSED: Budgets calculated successfully (Status: ${budgetRes.data.budget.status}).`);
    } else {
      console.log("❌ TEST 2 FAILED", budgetRes.data);
    }

    // 3. AI Cost Forecasting
    console.log("\n🧪 TEST 3: TRIGGER AI COST FORECASTING");
    const foreRes = await apiCall(`/platform/costs/forecast`, "GET", null, auth);
    if (foreRes.data.success && foreRes.data.forecast) {
      console.log(`✅ TEST 3 PASSED: AIOps analyzed growth and projected future infrastructure spend.`);
    } else {
      console.log("❌ TEST 3 FAILED", foreRes.data);
    }

    // 4. AI Resource Optimization
    console.log("\n🧪 TEST 4: FETCH AI RESOURCE OPTIMIZATION (WASTE DETECTION)");
    const optRes = await apiCall(`/platform/costs/optimizations`, "GET", null, auth);
    if (optRes.data.success && optRes.data.recommendations) {
      console.log(`✅ TEST 4 PASSED: FinOps AI identified resource bloat and recommended rightsizing.`);
    } else {
      console.log("❌ TEST 4 FAILED", optRes.data);
    }

    // 5. Chargeback
    console.log("\n🧪 TEST 5: SIMULATE CHARGEBACK GENERATION");
    const chargeRes = await apiCall(`/platform/costs/chargeback`, "GET", null, auth);
    if (chargeRes.data.success) {
      console.log(`✅ TEST 5 PASSED: Chargeback allocations generated successfully.`);
    } else {
      console.log("❌ TEST 5 FAILED", chargeRes.data);
    }

    // 6. Cost Health Analytics
    console.log("\n🧪 TEST 6: FETCH EXECUTIVE COST HEALTH DASHBOARD");
    const statRes = await apiCall(`/platform/costs/health`, "GET", null, auth);
    if (statRes.data.success) {
      console.log(`✅ TEST 6 PASSED: Executive FinOps Health Score retrieved successfully.`);
    } else {
      console.log("❌ TEST 6 FAILED", statRes.data);
    }

    console.log("\n🎉 ALL CLOUD COST INTELLIGENCE PLATFORM TESTS COMPLETED!");

  } catch (error) {
    console.error("❌ TEST EXECUTION FAILED:", error.message);
  }
}

runTests();
