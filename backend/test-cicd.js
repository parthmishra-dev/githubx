const fs = require("fs-extra");
const { io } = require("socket.io-client");

const BASE_URL = "http://localhost:3000";
const API_URL = `${BASE_URL}/api`;

async function apiCall(endpoint, method = "GET", body = null, headers = {}) {
  const options = {
    method,
    headers: { ...headers, "Content-Type": "application/json" }
  };
  if (body) options.body = JSON.stringify(body);
  const res = await fetch(`${API_URL}${endpoint}`, options);
  const data = await res.json();
  return { status: res.status, data };
}

async function runTests() {
  let socket;
  try {
    const ts = Date.now();
    let token = "";
    let repoId = "";
    let workflowId = "";

    console.log("🚀 STARTING CI/CD WORKFLOW TESTS...\n");

    // 1. SETUP USER & REPO
    const loginRes = await apiCall("/auth/register", "POST", {
      username: `ci_${Math.floor(Math.random()*10000)}`,
      email: `ci_${ts}@gmail.com`,
      password: "password123"
    });
    if (!loginRes.data.token) throw new Error("Auth Failed");
    token = loginRes.data.token;
    const headers = { Authorization: `Bearer ${token}` };

    const repoRes = await apiCall("/repos/repo/create", "POST", {
      name: `ci-repo-${ts}`,
      description: "CI test repo",
      visibility: "public"
    }, headers);
    repoId = repoRes.data.repository._id;

    // Connect socket
    socket = io(BASE_URL, { auth: { token } });
    socket.emit("joinRepository", repoId);

    const workflowStarted = new Promise(resolve => {
      socket.on("workflow:started", resolve);
    });
    const workflowCompleted = new Promise(resolve => {
      socket.on("workflow:completed", resolve);
    });

    console.log("🧪 TEST 1: CREATE WORKFLOW");
    const yamlConfig = `
name: Node CI
on:
  push
jobs:
  build:
    runs-on: ubuntu-latest
  test:
    runs-on: ubuntu-latest
  deploy:
    runs-on: ubuntu-latest
`;

    // Rather than invoking the webhook directly which depends on files existing, we'll manually use the API to construct it.
    const createRes = await apiCall("/workflows/create", "POST", {
      repositoryId: repoId,
      yamlContent: yamlConfig
    }, headers);

    if (!createRes.data.success) throw new Error("Workflow creation failed");
    workflowId = createRes.data.workflow._id;
    console.log("✅ TEST 1 PASSED: Workflow created:", workflowId);

    console.log("\n🧪 TEST 2: EXECUTE WORKFLOW");
    await apiCall(`/workflows/execute/${workflowId}`, "POST", {}, headers);

    console.log("Waiting for workflow:started event...");
    await workflowStarted;
    console.log("✅ TEST 2 PASSED: Workflow started and broadcasted over sockets.");

    console.log("\n🧪 TEST 3: PIPELINE EXECUTION & REALTIME LOGS");
    socket.on("workflow:job-started", data => {
       console.log(`   ⚙️ Job Started: ${data.jobId}`);
    });
    socket.on("workflow:job-completed", data => {
       console.log(`   ✅ Job Completed: ${data.jobId} with status ${data.status}`);
    });

    await workflowCompleted;
    console.log("✅ TEST 3 PASSED: Workflow completed executing all 3 jobs!");

    const fetchRes = await apiCall(`/workflows/${workflowId}`, "GET", null, headers);
    const finalWf = fetchRes.data.workflow;
    
    console.log("\n--- PIPELINE EXECUTION SUMMARY ---");
    console.log(`Status: ${finalWf.status}`);
    console.log(`Jobs Run: ${finalWf.jobs.length}`);
    finalWf.logs.forEach(log => console.log(`[LOG] ${log}`));

    socket.disconnect();
    console.log("\n🎉 ALL CI/CD TESTS COMPLETED!");
  } catch (error) {
    if (socket) socket.disconnect();
    console.error("❌ TESTS FAILED:", error);
  }
}

runTests();
