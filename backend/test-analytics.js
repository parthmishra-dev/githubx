const fs = require("fs-extra");

const BASE_URL = "http://localhost:3000/api";

async function apiCall(endpoint, method = "GET", body = null, headers = {}) {
  const options = {
    method,
    headers: { ...headers, "Content-Type": "application/json" }
  };
  if (body) options.body = JSON.stringify(body);
  const res = await fetch(`${BASE_URL}${endpoint}`, options);
  const data = await res.json();
  return { status: res.status, data };
}

async function runTests() {
  try {
    const ts = Date.now();
    let token = "";
    let repoId = "";

    console.log("🚀 STARTING MONITORING & ANALYTICS TESTS...\n");

    // 1. SETUP USER & REPO
    const loginRes = await apiCall("/auth/register", "POST", {
      username: `analytics_${Math.floor(Math.random()*10000)}`,
      email: `analytics_${ts}@gmail.com`,
      password: "password123"
    });
    if (!loginRes.data.token) throw new Error("Auth Failed");
    token = loginRes.data.token;
    const headers = { Authorization: `Bearer ${token}` };

    const repoRes = await apiCall("/repos/repo/create", "POST", {
      name: `analytics-repo-${ts}`,
      description: "Analytics test repo",
      visibility: "public"
    }, headers);
    repoId = repoRes.data.repository._id;

    // We simulate creating a workflow to have at least some data point
    const yamlConfig = `
name: Node CI
on: push
jobs:
  build:
    runs-on: ubuntu-latest
`;
    const createRes = await apiCall("/workflows/create", "POST", {
      repositoryId: repoId,
      yamlContent: yamlConfig
    }, headers);

    const workflowId = createRes.data.workflow._id;
    await apiCall(`/workflows/execute/${workflowId}`, "POST", {}, headers);

    // Wait a brief moment for the workflow to spin up and complete (mock takes ~1s per job)
    console.log("Waiting 2s for background workflows to register...");
    await new Promise(r => setTimeout(r, 2000));

    console.log("\n🧪 TEST 1: REPOSITORY ANALYTICS");
    const analyticsRes = await apiCall(`/analytics/repository/${repoId}`, "GET", null, headers);
    if (!analyticsRes.data.success) {
      console.error(analyticsRes.data);
      throw new Error("Failed to get analytics");
    }
    const analytics = analyticsRes.data.analytics;
    
    console.log(`✅ TEST 1 PASSED: Analytics fetched.`);
    console.log(`   - Health Score: ${analytics.healthScore}`);
    console.log(`   - Workflows Recorded: ${analytics.workflowMetrics.totalRuns}`);
    console.log(`   - Contributors Tracked: ${analytics.contributors.length}`);

    console.log("\n🧪 TEST 2: SYSTEM MONITORING");
    const sysRes = await apiCall(`/analytics/system`, "GET", null, headers);
    if (!sysRes.data.success) throw new Error("Failed to get system monitoring");
    const metrics = sysRes.data.metrics;
    
    console.log(`✅ TEST 2 PASSED: Monitoring fetched.`);
    console.log(`   - Active Users (Total DB): ${metrics.activeUsers}`);
    console.log(`   - Open Pull Requests: ${metrics.openPullRequests}`);
    
    console.log("\n🧪 TEST 3: AI INSIGHTS");
    const aiRes = await apiCall(`/analytics/insights/${repoId}`, "GET", null, headers);
    if (!aiRes.data.success) throw new Error("Failed to get AI insights");
    
    console.log(`✅ TEST 3 PASSED: Insights fetched.`);
    aiRes.data.insights.forEach(insight => console.log(`   💡 ${insight}`));

    console.log("\n🎉 ALL ANALYTICS TESTS COMPLETED!");
  } catch (error) {
    console.error("❌ TESTS FAILED:", error);
  }
}

runTests();
