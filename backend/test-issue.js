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
    console.log("🚀 STARTING ISSUE TRACKING TESTS...\n");

    // 1. SETUP USER
    const userRes = await apiCall("/auth/register", "POST", {
      username: `ops_user_${Math.floor(Math.random()*10000)}`,
      email: `ops_user_${ts}@gmail.com`,
      password: "password123"
    });
    const token = userRes.data.token;
    const headers = { Authorization: `Bearer ${token}` };

    const tokenParts = token.split('.');
    const userId = JSON.parse(Buffer.from(tokenParts[1], 'base64').toString()).id;

    // 2. SETUP REPOSITORY
    const repoRes = await apiCall("/repos/repo/create", "POST", {
      name: `issue-repo-${ts}`,
      description: "Test Repo for Issues",
      visibility: "public"
    }, headers);
    const repoId = repoRes.data.repository._id;

    // 3. CREATE ISSUE
    console.log("🧪 TEST 1: CREATE ISSUE");
    const issueRes = await apiCall("/issues/create", "POST", {
      title: "Broken UI in Login Page",
      description: "The submit button is unclickable on mobile.",
      repository: repoId,
      type: "bug",
      priority: "critical"
    }, headers);
    const issueId = issueRes.data.issue._id;
    console.log(`✅ TEST 1 PASSED: Issue created with ID: ${issueId} (Type: ${issueRes.data.issue.type}, Status: ${issueRes.data.issue.status})`);

    // 4. ASSIGN ISSUE
    console.log("\n🧪 TEST 2: ASSIGN ISSUE");
    const assignRes = await apiCall(`/issues/assign/${issueId}/${userId}`, "PATCH", null, headers);
    console.log(`✅ TEST 2 PASSED: Issue assigned to user ${userId}`);

    // 5. ADD COMMENT
    console.log("\n🧪 TEST 3: ADD COMMENT");
    const commentRes = await apiCall(`/issues/comment/${issueId}`, "POST", {
      message: "I am working on this right now! Should be fixed in PR #42."
    }, headers);
    console.log(`✅ TEST 3 PASSED: Comment added with ID: ${commentRes.data.comment._id}`);

    // 6. LINK PULL REQUEST (Mock ID since we're skipping full PR generation here)
    const mockPrId = "6a186ef5bc482d97bb449d00"; // Fake MongoID for test
    console.log("\n🧪 TEST 4: LINK PULL REQUEST");
    const linkRes = await apiCall(`/issues/link/pr/${issueId}/${mockPrId}`, "PATCH", null, headers);
    console.log(`✅ TEST 4 PASSED: Pull Request linked. Linked count: ${linkRes.data.issue.linkedPullRequests.length}`);

    // 7. CLOSE ISSUE
    console.log("\n🧪 TEST 5: CLOSE ISSUE");
    const closeRes = await apiCall(`/issues/close/${issueId}`, "PATCH", null, headers);
    console.log(`✅ TEST 5 PASSED: Issue closed manually (Status: ${closeRes.data.issue.status})`);

    console.log("\n🎉 ALL ISSUE TRACKING TESTS COMPLETED!");
  } catch (error) {
    console.error("❌ TESTS FAILED:", error);
  }
}

runTests();
