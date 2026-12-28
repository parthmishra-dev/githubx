const fs = require("fs-extra");
const path = require("path");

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
    console.log("🚀 STARTING ADVANCED SEARCH & DISCOVERY TESTS...\n");

    // 1. SETUP USER
    const userRes = await apiCall("/auth/register", "POST", {
      username: `search_user_${Math.floor(Math.random()*10000)}`,
      email: `search_user_${ts}@gmail.com`,
      password: "password123"
    });
    
    // In case user exists, login
    let token = userRes.data?.token;
    if (!token) {
       const loginRes = await apiCall("/auth/login", "POST", {
         email: `search_user_${ts}@gmail.com`,
         password: "password123"
       });
       token = loginRes.data.token;
    }
    const headers = { Authorization: `Bearer ${token}` };

    // 2. CREATE A REPOSITORY
    console.log("🧪 SEEDING DATA: CREATE REPOSITORY");
    const repoRes = await apiCall("/repos/repo/create", "POST", {
      name: `search-repo-${ts}`,
      description: "A special repository for testing elastic search queries",
      visibility: "public"
    }, headers);
    const repoId = repoRes.data.repository._id;

    const issueRes = await apiCall("/issues/create", "POST", {
      title: "Critical search bug in production",
      description: "Search is failing for elastic queries",
      repository: repoId
    }, headers);
    console.log("ISSUE CREATE RES:", issueRes.data);

    // Wait a brief moment to allow any indexes to settle
    await new Promise(r => setTimeout(r, 1000));

    // 4. TEST GLOBAL SEARCH
    console.log("\n🧪 TEST 1: GLOBAL SEARCH");
    const globalRes = await apiCall(`/search/global?q=elastic`, "GET", null, headers);
    
    let globalPassed = false;
    if (globalRes.data.success) {
      const { repositories, issues } = globalRes.data;
      if (repositories.length > 0 || issues.length > 0) {
        globalPassed = true;
      }
    }
    console.log(globalPassed ? "✅ TEST 1 PASSED: Global Search returned results." : "❌ TEST 1 FAILED: Global Search empty.");

    // 5. TEST REPOSITORY SEARCH
    console.log("\n🧪 TEST 2: REPOSITORY SEARCH");
    const repoSearchRes = await apiCall(`/search/repositories?q=special`, "GET", null, headers);
    if (repoSearchRes.data.success && repoSearchRes.data.repositories.length > 0) {
      console.log(`✅ TEST 2 PASSED: Repository Search found ${repoSearchRes.data.repositories.length} repos.`);
    } else {
      console.log("❌ TEST 2 FAILED");
    }

    // 6. TEST ISSUE SEARCH
    console.log("\n🧪 TEST 3: ISSUE SEARCH");
    const issueSearchRes = await apiCall(`/search/issues?q=critical`, "GET", null, headers);
    if (issueSearchRes.data.success && issueSearchRes.data.issues.length > 0) {
      console.log(`✅ TEST 3 PASSED: Issue Search found ${issueSearchRes.data.issues.length} issues.`);
    } else {
      console.log("❌ TEST 3 FAILED", issueSearchRes.data);
    }

    // 7. TEST ANALYTICS
    console.log("\n🧪 TEST 4: SEARCH ANALYTICS");
    const analyticsRes = await apiCall("/search/analytics", "GET", null, headers);
    if (analyticsRes.data.success && analyticsRes.data.analytics.totalSearches > 0) {
      console.log(`✅ TEST 4 PASSED: Analytics captured ${analyticsRes.data.analytics.totalSearches} total queries.`);
    } else {
      console.log("❌ TEST 4 FAILED", analyticsRes.data);
    }
    
    console.log("\n🎉 ALL SEARCH & DISCOVERY TESTS COMPLETED!");
  } catch (error) {
    console.error("❌ TESTS FAILED:", error);
  }
}

runTests();
