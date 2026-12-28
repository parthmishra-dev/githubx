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
  console.log("🚀 STARTING AI SPRINT PLANNER TESTS...\n");

  try {
    const ts = Date.now();
    
    // 1. Setup User & Project
    console.log("🧪 SEEDING DATA: REGISTER USER & CREATE PROJECT");
    const u = `sprinttest_${Math.floor(Math.random()*10000)}`;
    const userRes = await apiCall("/auth/register", "POST", { username: u, email: `${u}@test.com`, password: "password123" });
    const token = userRes.data.token;
    const auth = { Authorization: `Bearer ${token}` };

    const repoRes = await apiCall("/repos/repo/create", "POST", {
      name: `sprint-repo-${ts}`,
      description: "Testing AI Sprint Planner",
      visibility: "public"
    }, auth);
    
    if (!repoRes.data.repository) {
      console.error("❌ Failed to create repo", repoRes.data);
      return;
    }
    const repoId = repoRes.data.repository._id;

    // Use Repository ID as a proxy for Project ID for the test since they share the same ObjectID type
    const projectId = repoId;

    // 2. Generate Sprint Plan
    console.log("\n🧪 TEST 1: GENERATE SPRINT PLAN");
    const sprintRes = await apiCall(`/ai/planning/sprint/${projectId}`, "POST", null, auth);
    if (sprintRes.data.success && sprintRes.data.sprintPlan) {
      console.log(`✅ TEST 1 PASSED: Sprint Plan generated. Forecasted Delivery: ${sprintRes.data.forecast.estimatedCompletion}.`);
    } else {
      console.log("❌ TEST 1 FAILED", sprintRes.data);
    }

    // 3. Get Capacity Analysis
    console.log("\n🧪 TEST 2: GET CAPACITY ANALYSIS");
    const capRes = await apiCall(`/ai/planning/capacity/${projectId}`, "GET", null, auth);
    if (capRes.data.success && capRes.data.capacity) {
      console.log(`✅ TEST 2 PASSED: Capacity Analysis retrieved. Available: ${capRes.data.capacity.availableCapacity} points.`);
    } else {
      console.log("❌ TEST 2 FAILED", capRes.data);
    }

    // 4. Get Project Forecast
    console.log("\n🧪 TEST 3: GET PROJECT FORECAST");
    const forecastRes = await apiCall(`/ai/planning/forecast/project/${projectId}`, "GET", null, auth);
    if (forecastRes.data.success && forecastRes.data.forecast) {
      console.log(`✅ TEST 3 PASSED: Project forecast retrieved. Confidence: ${forecastRes.data.forecast.confidenceScore}%.`);
    } else {
      console.log("❌ TEST 3 FAILED", forecastRes.data);
    }

    // 5. Generate Roadmap
    console.log("\n🧪 TEST 4: GENERATE ROADMAP (LLM)");
    const roadRes = await apiCall(`/ai/planning/roadmap/${projectId}`, "POST", null, auth);
    if (roadRes.data.success && roadRes.data.roadmap) {
      console.log(`✅ TEST 4 PASSED: AI Strategic Roadmap generated.`);
    } else {
      console.log("❌ TEST 4 FAILED", roadRes.data);
    }
    
    // 6. Generate Retrospective
    console.log("\n🧪 TEST 5: GENERATE RETROSPECTIVE (LLM)");
    const retroRes = await apiCall(`/ai/planning/retrospective/SPRINT-1`, "POST", null, auth);
    if (retroRes.data.success && retroRes.data.retro) {
      console.log(`✅ TEST 5 PASSED: AI Sprint Retrospective generated.`);
    } else {
      console.log("❌ TEST 5 FAILED", retroRes.data);
    }

    console.log("\n🎉 ALL AI SPRINT PLANNER TESTS COMPLETED!");

  } catch (error) {
    console.error("❌ TEST EXECUTION FAILED:", error.message);
  }
}

runTests();
