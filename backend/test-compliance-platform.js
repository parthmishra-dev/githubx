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
  console.log("🚀 STARTING ENTERPRISE COMPLIANCE CENTER TESTS...\n");

  try {
    const u = `grctest_${Math.floor(Math.random()*10000)}`;
    const userRes = await apiCall("/auth/register", "POST", { username: u, email: `${u}@test.com`, password: "password123" });
    const token = userRes.data.token;
    const auth = { Authorization: `Bearer ${token}` };

    // 1. Compliance Overview
    console.log("🧪 TEST 1: FETCH COMPLIANCE OVERVIEW");
    const overRes = await apiCall(`/platform/compliance/overview`, "GET", null, auth);
    if (overRes.data.success && overRes.data.overview) {
      console.log(`✅ TEST 1 PASSED: Compliance status retrieved. Overall Score: ${overRes.data.overview.overallComplianceScore}`);
    } else {
      console.log("❌ TEST 1 FAILED", overRes.data);
      return;
    }

    // 2. Framework Status
    console.log("\n🧪 TEST 2: FETCH FRAMEWORK STATUSES");
    const frameRes = await apiCall(`/platform/compliance/frameworks`, "GET", null, auth);
    if (frameRes.data.success) {
      console.log(`✅ TEST 2 PASSED: Loaded ${frameRes.data.frameworks.length} compliance frameworks (e.g., SOC 2, ISO 27001).`);
    } else {
      console.log("❌ TEST 2 FAILED", frameRes.data);
    }

    // 3. AI Risk Register
    console.log("\n🧪 TEST 3: TRIGGER AI COMPLIANCE RISK ASSESSMENT");
    const riskRes = await apiCall(`/platform/compliance/risks`, "GET", null, auth);
    if (riskRes.data.success && riskRes.data.risks.length > 0) {
      console.log(`✅ TEST 3 PASSED: AIOps detected compliance risk: ${riskRes.data.risks[0].title}.`);
    } else {
      console.log("❌ TEST 3 FAILED", riskRes.data);
    }

    // 4. Audit Automation
    console.log("\n🧪 TEST 4: FETCH AUDIT PROGRESS");
    const auditRes = await apiCall(`/platform/compliance/audits`, "GET", null, auth);
    if (auditRes.data.success) {
      console.log(`✅ TEST 4 PASSED: Scheduled/Active Audits retrieved successfully.`);
    } else {
      console.log("❌ TEST 4 FAILED", auditRes.data);
    }

    // 5. Evidence Collection
    console.log("\n🧪 TEST 5: VALIDATE EVIDENCE COLLECTION");
    const evRes = await apiCall(`/platform/compliance/evidence`, "GET", null, auth);
    if (evRes.data.success) {
      console.log(`✅ TEST 5 PASSED: Automatically gathered compliance evidence files verified.`);
    } else {
      console.log("❌ TEST 5 FAILED", evRes.data);
    }

    // 6. Trust Center
    console.log("\n🧪 TEST 6: FETCH TRUST CENTER STATUS");
    const trustRes = await apiCall(`/platform/compliance/trust-center`, "GET", null, auth);
    if (trustRes.data.success) {
      console.log(`✅ TEST 6 PASSED: Trust Center status is [${trustRes.data.trust.publicStatus}].`);
    } else {
      console.log("❌ TEST 6 FAILED", trustRes.data);
    }

    // 7. Compliance Health Analytics
    console.log("\n🧪 TEST 7: FETCH EXECUTIVE COMPLIANCE DASHBOARD");
    const statRes = await apiCall(`/platform/compliance/health`, "GET", null, auth);
    if (statRes.data.success) {
      console.log(`✅ TEST 7 PASSED: Executive GRC Health Score retrieved successfully.`);
    } else {
      console.log("❌ TEST 7 FAILED", statRes.data);
    }

    console.log("\n🎉 ALL ENTERPRISE COMPLIANCE CENTER TESTS COMPLETED!");

  } catch (error) {
    console.error("❌ TEST EXECUTION FAILED:", error.message);
  }
}

runTests();
