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
  console.log("🚀 STARTING PLATFORM COMMAND CENTER TESTS...\n");

  try {
    const u = `cmdtst_${Math.floor(Math.random()*10000)}`;
    const userRes = await apiCall("/auth/register", "POST", { username: u, email: `${u}@test.com`, password: "password123" });
    const token = userRes.data.token;
    const auth = { Authorization: `Bearer ${token}` };

    // 1. Global Platform Overview
    console.log("🧪 TEST 1: FETCH GLOBAL PLATFORM OVERVIEW");
    const overRes = await apiCall(`/platform/command-center/overview`, "GET", null, auth);
    if (overRes.data.success && overRes.data.overview) {
      console.log(`✅ TEST 1 PASSED: Platform Overview loaded. Score: ${overRes.data.overview.platformScore}`);
    } else {
      console.log("❌ TEST 1 FAILED", overRes.data);
      return;
    }

    // 2. Executive Dashboard
    console.log("\n🧪 TEST 2: FETCH EXECUTIVE DASHBOARD");
    const execRes = await apiCall(`/platform/command-center/executive`, "GET", null, auth);
    if (execRes.data.success && execRes.data.executive) {
      console.log(`✅ TEST 2 PASSED: Executive metrics aggregated successfully.`);
    } else {
      console.log("❌ TEST 2 FAILED", execRes.data);
    }

    // 3. Operational Dashboards (Operations, Security, FinOps)
    console.log("\n🧪 TEST 3: FETCH SEGMENTED DASHBOARDS");
    const opsRes = await apiCall(`/platform/command-center/operations`, "GET", null, auth);
    const secRes = await apiCall(`/platform/command-center/security`, "GET", null, auth);
    const finRes = await apiCall(`/platform/command-center/financial`, "GET", null, auth);
    
    if (opsRes.data.success && secRes.data.success && finRes.data.success) {
      console.log(`✅ TEST 3 PASSED: Cross-domain operational data synced.`);
    } else {
      console.log("❌ TEST 3 FAILED");
    }

    // 4. Enterprise KPI Engine
    console.log("\n🧪 TEST 4: FETCH ENTERPRISE KPIS");
    const kpiRes = await apiCall(`/platform/command-center/kpis`, "GET", null, auth);
    if (kpiRes.data.success && kpiRes.data.kpis.length > 0) {
      console.log(`✅ TEST 4 PASSED: KPI Engine tracking enterprise targets (e.g., MTTR, Cost per Deployment).`);
    } else {
      console.log("❌ TEST 4 FAILED", kpiRes.data);
    }

    // 5. Enterprise Health Scores
    console.log("\n🧪 TEST 5: FETCH ENTERPRISE HEALTH SCORES");
    const healthRes = await apiCall(`/platform/command-center/health`, "GET", null, auth);
    if (healthRes.data.success) {
      console.log(`✅ TEST 5 PASSED: Enterprise Health Scores retrieved.`);
    } else {
      console.log("❌ TEST 5 FAILED", healthRes.data);
    }

    // 6. AI Executive Assistant (Board Report)
    console.log("\n🧪 TEST 6: TRIGGER AI EXECUTIVE ASSISTANT");
    const aiRes = await apiCall(`/platform/command-center/reports/executive`, "POST", null, auth);
    if (aiRes.data.success && aiRes.data.report) {
      console.log(`✅ TEST 6 PASSED: AI Executive Assistant generated Board Report successfully.`);
    } else {
      console.log("❌ TEST 6 FAILED", aiRes.data);
    }

    console.log("\n🎉 ALL PLATFORM COMMAND CENTER TESTS COMPLETED!");

  } catch (error) {
    console.error("❌ TEST EXECUTION FAILED:", error.message);
  }
}

runTests();
