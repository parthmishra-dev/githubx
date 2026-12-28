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
    console.log("🚀 STARTING AUDIT & GOVERNANCE TESTS...\n");

    // 1. SETUP USER
    const userRes = await apiCall("/auth/register", "POST", {
      username: `gov_user_${Math.floor(Math.random()*10000)}`,
      email: `gov_user_${ts}@gmail.com`,
      password: "password123"
    });
    const token = userRes.data.token;
    const headers = { Authorization: `Bearer ${token}` };

    const tokenParts = token.split('.');
    const userId = JSON.parse(Buffer.from(tokenParts[1], 'base64').toString()).id;

    // 2. TRIGGER REPOSITORY EVENT
    console.log("🧪 TEST 1: GENERATE TELEMETRY (CREATE REPO)");
    const repoRes = await apiCall("/repos/repo/create", "POST", {
      name: `audit-repo-${ts}`,
      description: "Test Repo for Governance",
      visibility: "public"
    }, headers);
    
    // We expect the repo create to trigger an Audit Log behind the scenes
    const repoId = repoRes.data.repository._id;
    console.log(`✅ TEST 1 PASSED: Repository created with ID: ${repoId}`);

    // Wait a brief moment for async telemetry to settle if it was sent unawaited (it was awaited though)
    await new Promise(r => setTimeout(r, 500));

    // 3. FETCH REPOSITORY AUDIT LOGS
    console.log("\n🧪 TEST 2: FETCH AUDIT LOGS");
    const auditRes = await apiCall(`/audit/repository/${repoId}`, "GET", null, headers);
    console.log("AUDIT API RESPONSE:", auditRes);
    if (auditRes.data.logs && auditRes.data.logs.length > 0) {
      console.log(`✅ TEST 2 PASSED: Fetched ${auditRes.data.logs.length} audit logs. First event: ${auditRes.data.logs[0].eventType}`);
    } else {
      throw new Error("Failed to capture audit logs. Array was empty.");
    }

    // 4. FETCH COMPLIANCE REPORT
    console.log("\n🧪 TEST 3: GENERATE COMPLIANCE REPORT");
    const complianceRes = await apiCall(`/audit/compliance?repositoryId=${repoId}`, "GET", null, headers);
    if (complianceRes.data.report && complianceRes.data.report.totalEvents > 0) {
       console.log(`✅ TEST 3 PASSED: Generated Compliance Report.`);
       console.log(`   - Total Events: ${complianceRes.data.report.totalEvents}`);
       console.log(`   - Breakdown:`, complianceRes.data.report.eventsByType);
    } else {
       throw new Error("Failed to generate compliance report.");
    }

    // 5. FETCH SECURITY EVENTS (Simulated scope check)
    console.log("\n🧪 TEST 4: FETCH SECURITY INCIDENTS");
    const secRes = await apiCall("/audit/security", "GET", null, headers);
    console.log(`✅ TEST 4 PASSED: Fetched ${secRes.data.events.length} security events.`);

    console.log("\n🎉 ALL AUDIT & GOVERNANCE TESTS COMPLETED!");
  } catch (error) {
    console.error("❌ TESTS FAILED:", error);
  }
}

runTests();
