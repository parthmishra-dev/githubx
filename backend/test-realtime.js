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
  const ts = Date.now();
  let token = "";
  let userId = "";
  let repoId = "";
  let prId = "";
  let headers = {};

  try {
    console.log("🚀 STARTING REALTIME COLLABORATION TESTS...\n");

    // SETUP REST DATA
    console.log("SETUP: Creating user and repository...");
    const loginRes = await apiCall("/auth/register", "POST", {
      username: `rt_user_${Math.floor(Math.random()*10000)}`,
      email: `rt_${ts}@gmail.com`,
      password: "password123"
    });
    token = loginRes.data.token;
    headers = { Authorization: `Bearer ${token}` };

    const repoRes = await apiCall("/repos/repo/create", "POST", {
      name: `rt-repo-${ts}`,
      description: "Realtime test repo",
      visibility: "public"
    }, headers);
    repoId = repoRes.data.repository._id;

    // Connect Socket with JWT
    console.log("\n🧪 TEST 1: SOCKET AUTHENTICATION");
    socket = io(BASE_URL, {
      auth: { token }
    });

    await new Promise((resolve, reject) => {
      socket.on("connect", () => {
        console.log(`✅ TEST 1 PASSED: Socket connected successfully (${socket.id})`);
        resolve();
      });
      socket.on("connect_error", (err) => {
        reject(err);
      });
    });

    console.log("\n🧪 TEST 2: JOIN REPOSITORY ROOM");
    socket.emit("joinRepository", repoId);
    
    // Listen for file update
    const fileUpdatePromise = new Promise(resolve => {
      socket.on("file:create", (data) => {
        console.log("   📥 Received file:create event over socket:", data.filePath);
        resolve(data);
      });
    });

    console.log("\n🧪 TEST 3: REALTIME FILE BROADCAST");
    // Trigger REST API to create a file
    await apiCall("/files/create", "POST", {
      repoId,
      branch: "main",
      filePath: "rt-test.js",
      content: "console.log('realtime');"
    }, headers);

    const fileEvent = await fileUpdatePromise;
    if (fileEvent && fileEvent.filePath === "rt-test.js") {
      console.log("✅ TEST 3 PASSED: File create event successfully broadcasted to room");
    } else {
      throw new Error("File broadcast failed");
    }

    // Set up PR
    await apiCall("/branches/create", "POST", {
      repositoryId: repoId,
      branchName: "development",
      sourceBranch: "main"
    }, headers);
    await apiCall("/files/create", "POST", {
      repoId,
      branch: "development",
      filePath: "rt-test2.js",
      content: "test"
    }, headers);

    const prRes = await apiCall("/pull-requests/create", "POST", {
      repositoryId: repoId,
      title: "Realtime PR",
      description: "Test live events",
      sourceBranch: "development",
      targetBranch: "main"
    }, headers);
    prId = prRes.data.pullRequest._id;

    // Listen for PR comment event
    const prCommentPromise = new Promise(resolve => {
      socket.on("pr:comment", (data) => {
        console.log("   📥 Received pr:comment event over socket:", data.prId);
        resolve(data);
      });
    });

    console.log("\n🧪 TEST 4: REALTIME PR BROADCAST");
    await apiCall(`/pull-requests/comment/${prId}`, "POST", {
      comment: "Live comment!"
    }, headers);

    const prEvent = await prCommentPromise;
    if (prEvent && prEvent.prId === prId) {
      console.log("✅ TEST 4 PASSED: PR comment event successfully broadcasted");
    } else {
      throw new Error("PR broadcast failed");
    }

    console.log("\n🎉 ALL REALTIME TESTS PASSED SUCCESSFULLY! 🎉");
    socket.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("\n❌ TEST FAILED:", error);
    if (socket) socket.disconnect();
    process.exit(1);
  }
}

runTests();
