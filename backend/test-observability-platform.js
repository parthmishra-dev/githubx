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
  console.log("🚀 STARTING CLOUD OBSERVABILITY PLATFORM TESTS...\n");

  try {
    const u = `obsvtest_${Math.floor(Math.random()*10000)}`;
    const userRes = await apiCall("/auth/register", "POST", { username: u, email: `${u}@test.com`, password: "password123" });
    const token = userRes.data.token;
    const auth = { Authorization: `Bearer ${token}` };
    const testServiceId = `service-${Date.now()}`;

    // 1. Get Logs
    console.log("🧪 TEST 1: FETCH CENTRALIZED LOGS");
    const logsRes = await apiCall(`/platform/observability/logs`, "GET", null, auth);
    if (logsRes.data.success) {
      console.log(`✅ TEST 1 PASSED: Logs fetched. Count: ${logsRes.data.logs.length}`);
    } else {
      console.log("❌ TEST 1 FAILED", logsRes.data);
    }

    // 2. APM Performance
    console.log("\n🧪 TEST 2: GENERATE APM PERFORMANCE REPORT");
    const apmRes = await apiCall(`/platform/observability/performance/${testServiceId}`, "GET", null, auth);
    if (apmRes.data.success && apmRes.data.report) {
      console.log(`✅ TEST 2 PASSED: APM Report generated. Throughput: ${apmRes.data.report.throughput}, p99 Latency: ${apmRes.data.report.latency.p99}`);
    } else {
      console.log("❌ TEST 2 FAILED", apmRes.data);
    }

    // 3. AI Anomaly Detection
    console.log("\n🧪 TEST 3: TRIGGER AI ROOT CAUSE ANALYSIS (ANOMALY DETECTION)");
    const rcaRes = await apiCall(`/platform/observability/anomalies/${testServiceId}`, "GET", null, auth);
    if (rcaRes.data.success && rcaRes.data.anomalies) {
      console.log(`✅ TEST 3 PASSED: AI Anomaly Detection triggered! AIOps has returned a Root Cause Analysis report.`);
    } else {
      console.log("❌ TEST 3 FAILED", rcaRes.data);
    }

    // 4. Alerting
    console.log("\n🧪 TEST 4: FETCH THRESHOLD ALERTS");
    const alertsRes = await apiCall(`/platform/observability/alerts`, "GET", null, auth);
    if (alertsRes.data.success) {
      console.log(`✅ TEST 4 PASSED: Active alerts pipeline online.`);
    } else {
      console.log("❌ TEST 4 FAILED", alertsRes.data);
    }

    console.log("\n🎉 ALL CLOUD OBSERVABILITY PLATFORM TESTS COMPLETED!");

  } catch (error) {
    console.error("❌ TEST EXECUTION FAILED:", error.message);
  }
}

runTests();
