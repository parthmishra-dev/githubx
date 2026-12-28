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
  return { status: res.status, data: data.data || data };
}

async function runTests() {
  try {
    const ts = Date.now();
    console.log("🚀 STARTING ORGANIZATION TESTS...\n");

    // 1. SETUP USERS
    const ownerRes = await apiCall("/auth/register", "POST", {
      username: `owner_${Math.floor(Math.random()*10000)}`,
      email: `owner_${ts}@gmail.com`,
      password: "password123"
    });
    const ownerToken = ownerRes.data.token;
    const ownerHeaders = { Authorization: `Bearer ${ownerToken}` };

    const memberUsername = `member_${Math.floor(Math.random()*10000)}`;
    const memberRes = await apiCall("/auth/register", "POST", {
      username: memberUsername,
      email: `member_${ts}@gmail.com`,
      password: "password123"
    });
    const memberToken = memberRes.data.token;
    const memberHeaders = { Authorization: `Bearer ${memberToken}` };
    const memberTokenParts = memberToken.split('.');
    const memberPayload = JSON.parse(Buffer.from(memberTokenParts[1], 'base64').toString());
    const memberId = memberPayload.id;

    // 2. CREATE ORGANIZATION
    console.log("🧪 TEST 1: CREATE ORGANIZATION");
    const orgRes = await apiCall("/organizations/create", "POST", {
      name: `Acme Corp ${ts}`,
      description: "Test organization",
      visibility: "public"
    }, ownerHeaders);
    if (!orgRes.data.success) {
      console.error(orgRes.data);
      throw new Error("Failed to create organization");
    }
    const orgId = orgRes.data.organization._id;
    console.log(`✅ TEST 1 PASSED: Organization created: ${orgRes.data.organization.name}`);

    // 3. INVITE MEMBER
    console.log("\n🧪 TEST 2: INVITE MEMBER");
    const inviteRes = await apiCall(`/organizations/invite/${orgId}`, "POST", {
      targetUsername: memberUsername
    }, ownerHeaders);
    if (!inviteRes.data.success) {
      console.error(inviteRes.data);
      throw new Error("Failed to invite member");
    }
    const inviteId = inviteRes.data.invitation._id;
    console.log(`✅ TEST 2 PASSED: Invitation sent to ${memberUsername}`);

    // 4. ACCEPT INVITATION
    console.log("\n🧪 TEST 3: ACCEPT INVITATION");
    const acceptRes = await apiCall(`/organizations/invitation/accept/${inviteId}`, "POST", {}, memberHeaders);
    if (!acceptRes.data.success) throw new Error("Failed to accept invitation");
    console.log(`✅ TEST 3 PASSED: Invitation accepted`);

    // 5. UPDATE MEMBER ROLE
    console.log("\n🧪 TEST 4: UPDATE ROLE TO ADMIN");
    const roleRes = await apiCall(`/organizations/member/role/${orgId}/${memberId}`, "PATCH", {
      role: "admin"
    }, ownerHeaders);
    if (!roleRes.data.success) throw new Error("Failed to update role");
    console.log(`✅ TEST 4 PASSED: Member role updated to admin`);

    // 6. CREATE & ASSIGN REPOSITORY
    console.log("\n🧪 TEST 5: ASSIGN REPOSITORY");
    const repoRes = await apiCall("/repos/repo/create", "POST", {
      name: `org-repo-${ts}`,
      description: "Organization Repo",
      visibility: "public"
    }, ownerHeaders);
    const repoId = repoRes.data.repository._id;

    const assignRes = await apiCall(`/organizations/repository/${orgId}/${repoId}`, "POST", {}, ownerHeaders);
    if (!assignRes.data.success) throw new Error("Failed to assign repository");
    
    // Check if repo shows up in org's repos
    const getReposRes = await apiCall(`/organizations/repositories/${orgId}`, "GET", null, ownerHeaders);
    if (getReposRes.data.repositories.length === 0) throw new Error("Repository not showing up in org");
    console.log(`✅ TEST 5 PASSED: Repository assigned to Organization`);

    console.log("\n🎉 ALL ORGANIZATION TESTS COMPLETED!");
  } catch (error) {
    console.error("❌ TESTS FAILED:", error);
  }
}

runTests();
