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
  console.log("🚀 STARTING AI KNOWLEDGE GRAPH TESTS...\n");

  try {
    const ts = Date.now();
    
    // 1. Setup User & Repository
    console.log("🧪 SEEDING DATA: REGISTER USER & CREATE REPOSITORY");
    const u = `graphtest_${Math.floor(Math.random()*10000)}`;
    const userRes = await apiCall("/auth/register", "POST", { username: u, email: `${u}@test.com`, password: "password123" });
    const token = userRes.data.token;
    const auth = { Authorization: `Bearer ${token}` };

    const repoRes = await apiCall("/repos/repo/create", "POST", {
      name: `graph-repo-${ts}`,
      description: "Testing AI Knowledge Graph",
      visibility: "public"
    }, auth);
    
    if (!repoRes.data.repository) {
      console.error("❌ Failed to create repo", repoRes.data);
      return;
    }
    const repoId = repoRes.data.repository._id;

    // 2. Build Knowledge Graph
    console.log("\n🧪 TEST 1: BUILD KNOWLEDGE GRAPH");
    const buildRes = await apiCall(`/ai/knowledge/build/${repoId}`, "POST", null, auth);
    if (buildRes.data.success && buildRes.data.graph) {
      console.log(`✅ TEST 1 PASSED: Knowledge Graph built. Found ${buildRes.data.graph.nodes.length} nodes and ${buildRes.data.graph.edges.length} edges.`);
    } else {
      console.log("❌ TEST 1 FAILED", buildRes.data);
    }

    // 3. Knowledge Report
    console.log("\n🧪 TEST 2: KNOWLEDGE HEALTH REPORT");
    const reportRes = await apiCall(`/ai/knowledge/report/${repoId}`, "GET", null, auth);
    if (reportRes.data.success && reportRes.data.report) {
      console.log(`✅ TEST 2 PASSED: Graph health evaluated. Score: ${reportRes.data.report.knowledgeScore}/100.`);
    } else {
      console.log("❌ TEST 2 FAILED", reportRes.data);
    }

    // 4. Semantic Search
    console.log("\n🧪 TEST 3: SEMANTIC SEARCH (LLM)");
    const searchRes = await apiCall(`/ai/knowledge/search?q=authentication`, "GET", null, auth);
    if (searchRes.data.success && searchRes.data.results) {
      console.log(`✅ TEST 3 PASSED: Natural language query executed successfully on graph nodes.`);
    } else {
      console.log("❌ TEST 3 FAILED", searchRes.data);
    }
    
    // 5. Semantic Question Answering (RAG)
    console.log("\n🧪 TEST 4: CONTEXTUAL REASONING (RAG)");
    const qRes = await apiCall(`/ai/knowledge/ask/${repoId}`, "POST", {
      question: "Which teams own the AuthenticationService?"
    }, auth);
    
    if (qRes.data.success && qRes.data.answer) {
      console.log(`✅ TEST 4 PASSED: AI reasoned over structural graph connections to answer the user.`);
    } else {
      console.log("❌ TEST 4 FAILED", qRes.data);
    }

    console.log("\n🎉 ALL AI KNOWLEDGE GRAPH TESTS COMPLETED!");

  } catch (error) {
    console.error("❌ TEST EXECUTION FAILED:", error.message);
  }
}

runTests();
