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
    console.log("🚀 STARTING TEAM TESTS...\n");

    // 1. SETUP USER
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
    const memberTokenParts = memberRes.data.token.split('.');
    const memberId = JSON.parse(Buffer.from(memberTokenParts[1], 'base64').toString()).id;

    // 2. SETUP ORGANIZATION
    const orgRes = await apiCall("/organizations/create", "POST", {
      name: `Acme Corp ${ts}`,
      description: "Test organization",
      visibility: "public"
    }, ownerHeaders);
    if (!orgRes.data.success) throw new Error("Failed to create organization");
    const orgId = orgRes.data.organization._id;

    // Direct insert the member into org for faster testing (skipping the invite/accept flow for brevity)
    // Wait, the API doesn't expose a bypass. We must invite/accept.
    const inviteRes = await apiCall(`/organizations/invite/${orgId}`, "POST", { targetUsername: memberUsername }, ownerHeaders);
    const inviteId = inviteRes.data.invitation._id;
    await apiCall(`/organizations/invitation/accept/${inviteId}`, "POST", {}, { Authorization: `Bearer ${memberRes.data.token}` });

    // 3. CREATE TEAM
    console.log("🧪 TEST 1: CREATE TEAM");
    const teamRes = await apiCall("/teams/create", "POST", {
      name: `Engineering ${ts}`,
      description: "Core Engineering Team",
      organizationId: orgId,
      visibility: "public"
    }, ownerHeaders);
    
    if (!teamRes.data.success) {
      console.error(teamRes.data);
      throw new Error("Failed to create team");
    }
    const teamId = teamRes.data.team._id;
    console.log(`✅ TEST 1 PASSED: Team created: ${teamRes.data.team.name}`);

    // 4. ADD MEMBER TO TEAM
    console.log("\n🧪 TEST 2: ADD MEMBER TO TEAM");
    const addRes = await apiCall(`/teams/member/${teamId}`, "POST", {
      targetUsername: memberUsername
    }, ownerHeaders);
    if (!addRes.data.success) {
      console.error(addRes.data);
      throw new Error("Failed to add member to team");
    }
    console.log(`✅ TEST 2 PASSED: Member added to Team`);

    // 5. CREATE SUB TEAM
    console.log("\n🧪 TEST 3: CREATE SUB TEAM");
    const subRes = await apiCall(`/teams/subteam/${teamId}`, "POST", {
      name: `Backend ${ts}`,
      description: "Backend API Team",
      visibility: "public"
    }, ownerHeaders);
    if (!subRes.data.success) throw new Error("Failed to create sub team");
    console.log(`✅ TEST 3 PASSED: Sub Team created: ${subRes.data.subTeam.name}`);

    // 6. ASSIGN REPOSITORY TO TEAM
    console.log("\n🧪 TEST 4: ASSIGN REPOSITORY");
    const repoRes = await apiCall("/repos/repo/create", "POST", {
      name: `team-repo-${ts}`,
      description: "Team Repo",
      visibility: "public"
    }, ownerHeaders);
    const repoId = repoRes.data.repository._id;

    // Repository must belong to the organization before it can be assigned to a team
    await apiCall(`/organizations/repository/${orgId}/${repoId}`, "POST", {}, ownerHeaders);

    const assignRes = await apiCall(`/teams/repository/${teamId}/${repoId}`, "POST", {}, ownerHeaders);
    if (!assignRes.data.success) throw new Error("Failed to assign repository to team");
    
    console.log(`✅ TEST 4 PASSED: Repository assigned to Team`);

    console.log("\n🎉 ALL TEAM TESTS COMPLETED!");
  } catch (error) {
    console.error("❌ TESTS FAILED:", error);
  }
}

runTests();
