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
  console.log("🚀 STARTING AI ENGINEERING INSIGHTS TESTS...\n");

  try {
    const ts = Date.now();
    
    // 1. Setup User & Repository
    console.log("🧪 SEEDING DATA: REGISTER USER & CREATE REPOSITORY");
    const u = `insighttest_${Math.floor(Math.random()*10000)}`;
    const userRes = await apiCall("/auth/register", "POST", { username: u, email: `${u}@test.com`, password: "password123" });
    const token = userRes.data.token;
    const auth = { Authorization: `Bearer ${token}` };

    const repoRes = await apiCall("/repos/repo/create", "POST", {
      name: `insight-repo-${ts}`,
      description: "Testing AI Insights",
      visibility: "public"
    }, auth);
    
    if (!repoRes.data.repository) {
      console.error("❌ Failed to create repo", repoRes.data);
      return;
    }
    const repoId = repoRes.data.repository._id;

    // Use Repo ID as proxies for generic IDs like teamId, projectId, organizationId for this test suite
    const genericId = repoId;

    // 2. Repository Insights
    console.log("\n🧪 TEST 1: REPOSITORY INSIGHTS");
    const repoInsight = await apiCall(`/ai/insights/repository/${repoId}`, "GET", null, auth);
    if (repoInsight.data.success && repoInsight.data.insights) {
      console.log(`✅ TEST 1 PASSED: Repository Insights generated.`);
    } else {
      console.log("❌ TEST 1 FAILED", repoInsight.data);
    }

    // 3. Team Insights
    console.log("\n🧪 TEST 2: TEAM INSIGHTS");
    const teamInsight = await apiCall(`/ai/insights/team/TEAM-${genericId}`, "GET", null, auth);
    if (teamInsight.data.success && teamInsight.data.insights) {
      console.log(`✅ TEST 2 PASSED: Team Insights generated. Productivity Velocity: ${teamInsight.data.insights.metrics.productivity.velocity} points/wk.`);
    } else {
      console.log("❌ TEST 2 FAILED", teamInsight.data);
    }

    // 4. Executive Report (LLM)
    console.log("\n🧪 TEST 3: EXECUTIVE REPORT (LLM)");
    const execInsight = await apiCall(`/ai/insights/executive/ORG-${genericId}`, "GET", null, auth);
    if (execInsight.data.success && execInsight.data.report) {
      console.log(`✅ TEST 3 PASSED: LLM Executive Report generated.`);
    } else {
      console.log("❌ TEST 3 FAILED", execInsight.data);
    }

    // 5. Productivity Metrics
    console.log("\n🧪 TEST 4: PRODUCTIVITY METRICS");
    const prodInsight = await apiCall(`/ai/insights/productivity/TEAM-${genericId}`, "GET", null, auth);
    if (prodInsight.data.success && prodInsight.data.metrics) {
      console.log(`✅ TEST 4 PASSED: Productivity Metrics retrieved. Throughput: ${prodInsight.data.metrics.throughput} deployments.`);
    } else {
      console.log("❌ TEST 4 FAILED", prodInsight.data);
    }
    
    // 6. Risk Forecast
    console.log("\n🧪 TEST 5: RISK FORECAST");
    const riskInsight = await apiCall(`/ai/insights/risk/PROJ-${genericId}`, "GET", null, auth);
    if (riskInsight.data.success && riskInsight.data.risk) {
      console.log(`✅ TEST 5 PASSED: Predictive Risk Forecast retrieved. Risk Level: ${riskInsight.data.risk.riskLevel}.`);
    } else {
      console.log("❌ TEST 5 FAILED", riskInsight.data);
    }

    console.log("\n🎉 ALL AI ENGINEERING INSIGHTS TESTS COMPLETED!");

  } catch (error) {
    console.error("❌ TEST EXECUTION FAILED:", error.message);
  }
}

runTests();
