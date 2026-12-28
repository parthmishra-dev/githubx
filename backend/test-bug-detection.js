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
  console.log("🚀 STARTING AI BUG DETECTION TESTS...\n");

  try {
    const ts = Date.now();
    
    // 1. Setup User & Repo
    console.log("🧪 SEEDING DATA: REGISTER USER & CREATE REPOSITORY");
    const u = `bugtest_${Math.floor(Math.random()*10000)}`;
    const userRes = await apiCall("/auth/register", "POST", { username: u, email: `${u}@test.com`, password: "password123" });
    const token = userRes.data.token;
    const auth = { Authorization: `Bearer ${token}` };

    const repoRes = await apiCall("/repos/repo/create", "POST", {
      name: `bug-test-repo-${ts}`,
      description: "Testing AI Bug Detection",
      visibility: "public"
    }, auth);
    
    if (!repoRes.data.repository) {
      console.error("❌ Failed to create repo", repoRes.data);
      return;
    }
    const repoId = repoRes.data.repository._id;

    // 2. Scan Repository
    console.log("\n🧪 TEST 1: SCAN REPOSITORY");
    const scanRes = await apiCall(`/ai/bugs/scan/${repoId}`, "POST", null, auth);
    if (scanRes.data.success && scanRes.data.healthScore) {
      console.log(`✅ TEST 1 PASSED: Repository scanned. Found ${scanRes.data.bugReport.totalIssues} issues.`);
    } else {
      console.log("❌ TEST 1 FAILED", scanRes.data);
    }

    // 3. Security Report
    console.log("\n🧪 TEST 2: GET SECURITY REPORT");
    const secRes = await apiCall(`/ai/bugs/security/${repoId}`, "GET", null, auth);
    if (secRes.data.success && secRes.data.issues.length > 0) {
      console.log(`✅ TEST 2 PASSED: Security report retrieved with ${secRes.data.issues.length} issues.`);
    } else {
      console.log("❌ TEST 2 FAILED", secRes.data);
    }

    // 4. Performance Report
    console.log("\n🧪 TEST 3: GET PERFORMANCE REPORT");
    const perfRes = await apiCall(`/ai/bugs/performance/${repoId}`, "GET", null, auth);
    let sampleIssueId;
    if (perfRes.data.success && perfRes.data.issues.length > 0) {
      console.log(`✅ TEST 3 PASSED: Performance report retrieved with ${perfRes.data.issues.length} issues.`);
      sampleIssueId = perfRes.data.issues[0]._id;
    } else {
      console.log("❌ TEST 3 FAILED", perfRes.data);
    }

    // 5. Repository Health Score
    console.log("\n🧪 TEST 4: REPOSITORY HEALTH SCORE");
    const healthRes = await apiCall(`/ai/bugs/health/${repoId}`, "GET", null, auth);
    if (healthRes.data.success && healthRes.data.health) {
      console.log(`✅ TEST 4 PASSED: Overall Health Score: ${healthRes.data.health.overallScore}/100 (Security: ${healthRes.data.health.securityScore}, Perf: ${healthRes.data.health.performanceScore})`);
    } else {
      console.log("❌ TEST 4 FAILED", healthRes.data);
    }

    // 6. Generate Fix
    console.log("\n🧪 TEST 5: GENERATE AI FIX");
    if (sampleIssueId) {
      const fixRes = await apiCall(`/ai/bugs/fix/${sampleIssueId}`, "POST", null, auth);
      if (fixRes.data.success && fixRes.data.issue.suggestedFix) {
        console.log("✅ TEST 5 PASSED: Fix generated.");
      } else {
        console.log("❌ TEST 5 FAILED", fixRes.data);
      }
    } else {
      console.log("❌ TEST 5 SKIPPED: No issue ID available.");
    }

    console.log("\n🎉 ALL AI BUG DETECTION TESTS COMPLETED!");

  } catch (error) {
    console.error("❌ TEST EXECUTION FAILED:", error.message);
  }
}

runTests();
