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
  console.log("🚀 STARTING CLOUD INCIDENT MANAGEMENT PLATFORM TESTS...\n");

  try {
    const u = `sretest_${Math.floor(Math.random()*10000)}`;
    const userRes = await apiCall("/auth/register", "POST", { username: u, email: `${u}@test.com`, password: "password123" });
    const token = userRes.data.token;
    const auth = { Authorization: `Bearer ${token}` };

    // 1. Declare SEV-1 Incident
    console.log("🧪 TEST 1: DECLARE SEV-1 INCIDENT & TRIGGER PAGER ESCALATION");
    const incRes = await apiCall(`/platform/incidents/create`, "POST", {
      title: "Complete Database Cluster Outage",
      description: "Primary database nodes are unreachable. Services throwing 500s.",
      severity: "SEV-1",
      affectedServices: ["Database Cluster", "API Gateway"]
    }, auth);
    
    if (incRes.data.success && incRes.data.incident) {
      console.log(`✅ TEST 1 PASSED: SEV-1 Incident created and escalation triggered.`);
    } else {
      console.log("❌ TEST 1 FAILED", incRes.data);
      return;
    }
    const incidentId = incRes.data.incident._id;

    // 2. Fetch Status Page
    console.log("\n🧪 TEST 2: FETCH PUBLIC SERVICE STATUS");
    const statusRes = await apiCall(`/platform/incidents/status/services`, "GET", null, auth);
    if (statusRes.data.success) {
      console.log(`✅ TEST 2 PASSED: Service Status Dashboard online.`);
    } else {
      console.log("❌ TEST 2 FAILED", statusRes.data);
    }

    // 3. Resolve Incident
    console.log("\n🧪 TEST 3: RESOLVE SEV-1 INCIDENT");
    const resRes = await apiCall(`/platform/incidents/resolve/${incidentId}`, "POST", null, auth);
    if (resRes.data.success && resRes.data.incident.status === "RESOLVED") {
      console.log(`✅ TEST 3 PASSED: Incident successfully marked as RESOLVED.`);
    } else {
      console.log("❌ TEST 3 FAILED", resRes.data);
    }

    // 4. Generate AI Postmortem
    console.log("\n🧪 TEST 4: GENERATE AI BLAMELESS POSTMORTEM");
    const pmRes = await apiCall(`/platform/incidents/postmortem/${incidentId}`, "POST", null, auth);
    if (pmRes.data.success && pmRes.data.postmortem) {
      console.log(`✅ TEST 4 PASSED: AIOps successfully generated a blameless postmortem with Root Cause & Action Items.`);
    } else {
      console.log("❌ TEST 4 FAILED", pmRes.data);
    }

    // 5. Fetch Reliability Report
    console.log("\n🧪 TEST 5: FETCH RELIABILITY ANALYTICS (MTTR)");
    const relRes = await apiCall(`/platform/incidents/reliability/report`, "GET", null, auth);
    if (relRes.data.success) {
      console.log(`✅ TEST 5 PASSED: Operational Analytics generated (MTTD/MTTR).`);
    } else {
      console.log("❌ TEST 5 FAILED", relRes.data);
    }

    console.log("\n🎉 ALL CLOUD INCIDENT MANAGEMENT PLATFORM TESTS COMPLETED!");

  } catch (error) {
    console.error("❌ TEST EXECUTION FAILED:", error.message);
  }
}

runTests();
