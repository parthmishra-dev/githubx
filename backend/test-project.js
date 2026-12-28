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
    console.log("🚀 STARTING PROJECT MANAGEMENT TESTS...\n");

    // 1. SETUP USER
    const userRes = await apiCall("/auth/register", "POST", {
      username: `pm_user_${Math.floor(Math.random()*10000)}`,
      email: `pm_user_${ts}@gmail.com`,
      password: "password123"
    });
    console.log("User Res:", userRes.data);
    const token = userRes.data.token;
    const headers = { Authorization: `Bearer ${token}` };

    // 2. SETUP ORG
    const orgRes = await apiCall("/organizations/create", "POST", {
      name: `Agile Org ${ts}`,
      description: "Test Org for Projects"
    }, headers);
    console.log("Org Res:", orgRes.data);
    if (!orgRes.data.success) throw new Error("Failed to create org: " + JSON.stringify(orgRes.data));
    const orgId = orgRes.data.organization._id;

    // 3. CREATE PROJECT
    console.log("🧪 TEST 1: CREATE PROJECT");
    const projRes = await apiCall("/projects/create", "POST", {
      name: `Q3 Engineering Roadmap`,
      description: "Main development tracking board",
      organizationId: orgId
    }, headers);
    const projectId = projRes.data.project._id;
    console.log(`✅ TEST 1 PASSED: Project created with ID: ${projectId}`);

    // 4. CREATE TASK
    console.log("\n🧪 TEST 2: CREATE TASK");
    const taskRes = await apiCall(`/projects/task/${projectId}`, "POST", {
      title: "Implement RBAC Middleware",
      description: "Ensure routes are fully secured.",
      priority: "high"
    }, headers);
    const taskId = taskRes.data.task._id;
    console.log(`✅ TEST 2 PASSED: Task created with ID: ${taskId} (Status: ${taskRes.data.task.status})`);

    // 5. MOVE TASK
    console.log("\n🧪 TEST 3: MOVE TASK (KANBAN)");
    const moveRes = await apiCall(`/projects/task/move/${taskId}`, "PATCH", {
      status: "in-progress"
    }, headers);
    console.log(`✅ TEST 3 PASSED: Task moved to: ${moveRes.data.task.status}`);

    // 6. CREATE SPRINT
    console.log("\n🧪 TEST 4: CREATE SPRINT");
    const sprintRes = await apiCall(`/projects/sprint/${projectId}`, "POST", {
      name: "Sprint 42",
      startDate: new Date().toISOString(),
      endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      goal: "Ship Enterprise RBAC"
    }, headers);
    const sprintId = sprintRes.data.sprint._id;
    console.log(`✅ TEST 4 PASSED: Sprint planned with ID: ${sprintId}`);

    // 7. START SPRINT
    console.log("\n🧪 TEST 5: START SPRINT");
    const startSprintRes = await apiCall(`/projects/sprint/start/${sprintId}`, "PATCH", null, headers);
    console.log(`✅ TEST 5 PASSED: Sprint activated (Status: ${startSprintRes.data.sprint.status})`);

    // 8. GET ANALYTICS
    console.log("\n🧪 TEST 6: PROJECT ANALYTICS");
    const analyticsRes = await apiCall(`/projects/analytics/${projectId}`, "GET", null, headers);
    console.log(`✅ TEST 6 PASSED: Retrieved Analytics:`);
    console.dir(analyticsRes.data.analytics, { depth: null });

    console.log("\n🎉 ALL PROJECT MANAGEMENT TESTS COMPLETED!");
  } catch (error) {
    console.error("❌ TESTS FAILED:", error);
  }
}

runTests();
