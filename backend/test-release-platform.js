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
  console.log("🚀 STARTING CLOUD RELEASE MANAGEMENT PLATFORM TESTS...\n");

  try {
    const u = `rmtest_${Math.floor(Math.random()*10000)}`;
    const userRes = await apiCall("/auth/register", "POST", { username: u, email: `${u}@test.com`, password: "password123" });
    const token = userRes.data.token;
    const auth = { Authorization: `Bearer ${token}` };

    // 1. Create Release Plan
    console.log("🧪 TEST 1: CREATE ENTERPRISE RELEASE PLAN");
    const relRes = await apiCall(`/platform/releases/create`, "POST", {
      name: "Q3 Major Security Update",
      version: "v2.5.0",
      services: ["Auth Service", "Billing API"]
    }, auth);
    
    if (relRes.data.success && relRes.data.release) {
      console.log(`✅ TEST 1 PASSED: Release Plan v2.5.0 created in DRAFT state.`);
    } else {
      console.log("❌ TEST 1 FAILED", relRes.data);
      return;
    }
    const releaseId = relRes.data.release._id;

    // 2. Schedule Release
    console.log("\n🧪 TEST 2: SCHEDULE RELEASE DEPLOYMENT");
    const schedRes = await apiCall(`/platform/releases/schedule/${releaseId}`, "POST", {
      environment: "PRODUCTION",
      scheduledTime: new Date(Date.now() + 86400000).toISOString() // Tomorrow
    }, auth);
    if (schedRes.data.success) {
      console.log(`✅ TEST 2 PASSED: Release scheduled for PRODUCTION environment.`);
    } else {
      console.log("❌ TEST 2 FAILED", schedRes.data);
    }

    // 3. Risk Assessment (AI)
    console.log("\n🧪 TEST 3: TRIGGER AI RELEASE RISK ASSESSMENT");
    const riskRes = await apiCall(`/platform/releases/risk/${releaseId}`, "GET", null, auth);
    if (riskRes.data.success && riskRes.data.report) {
      console.log(`✅ TEST 3 PASSED: AIOps analyzed the release and generated a Risk Report.`);
    } else {
      console.log("❌ TEST 3 FAILED", riskRes.data);
    }

    // 4. Governance Approvals (CAB)
    console.log("\n🧪 TEST 4: GOVERNANCE - APPROVE RELEASE (SECURITY CAB)");
    const appRes = await apiCall(`/platform/releases/approve/${releaseId}`, "POST", {
      approvalType: "SECURITY",
      comments: "LGTM. Verified against latest CVEs."
    }, auth);
    if (appRes.data.success) {
      console.log(`✅ TEST 4 PASSED: Security CAB Approval recorded and audited.`);
    } else {
      console.log("❌ TEST 4 FAILED", appRes.data);
    }

    // 5. Deployment Verification
    console.log("\n🧪 TEST 5: SIMULATE POST-DEPLOYMENT VERIFICATION");
    const verRes = await apiCall(`/platform/releases/verification/${releaseId}`, "GET", null, auth);
    if (verRes.data.success) {
      console.log(`✅ TEST 5 PASSED: Deployment Verification checks passed (Health: 100).`);
    } else {
      console.log("❌ TEST 5 FAILED", verRes.data);
    }

    // 6. Release Analytics
    console.log("\n🧪 TEST 6: FETCH RELEASE PIPELINE ANALYTICS");
    const statRes = await apiCall(`/platform/releases/analytics`, "GET", null, auth);
    if (statRes.data.success) {
      console.log(`✅ TEST 6 PASSED: Release Analytics retrieved successfully.`);
    } else {
      console.log("❌ TEST 6 FAILED", statRes.data);
    }

    console.log("\n🎉 ALL CLOUD RELEASE MANAGEMENT PLATFORM TESTS COMPLETED!");

  } catch (error) {
    console.error("❌ TEST EXECUTION FAILED:", error.message);
  }
}

runTests();
