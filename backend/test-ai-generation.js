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
  console.log("🚀 STARTING AI CODE GENERATION TESTS...\n");

  try {
    const ts = Date.now();
    
    // 1. Setup User & Repo
    console.log("🧪 SEEDING DATA: REGISTER USER & CREATE REPOSITORY");
    const u = `aigen_${Math.floor(Math.random()*10000)}`;
    const userRes = await apiCall("/auth/register", "POST", { username: u, email: `${u}@test.com`, password: "password123" });
    const token = userRes.data.token;
    const auth = { Authorization: `Bearer ${token}` };

    const repoRes = await apiCall("/repos/repo/create", "POST", {
      name: `ai-gen-repo-${ts}`,
      description: "Testing AI Code Generation",
      visibility: "public"
    }, auth);
    
    if (!repoRes.data.repository) {
      console.error("❌ Failed to create repo", repoRes.data);
      return;
    }
    const repoId = repoRes.data.repository._id;

    // Wait a brief moment for async knowledge base creation hook
    await new Promise(r => setTimeout(r, 2000));

    // 2. Generate Backend Code
    console.log("\n🧪 TEST 1: GENERATE BACKEND CODE");
    const codeRes = await apiCall("/ai/generate/code", "POST", { repositoryId: repoId, prompt: "Create JWT middleware" }, auth);
    let generationId;
    if (codeRes.data.success && codeRes.data.generation) {
      console.log("✅ TEST 1 PASSED: Code generated.");
      generationId = codeRes.data.generation._id;
    } else {
      console.log("❌ TEST 1 FAILED", codeRes.data);
    }

    // 3. Generate React Component
    console.log("\n🧪 TEST 2: GENERATE REACT COMPONENT");
    const compRes = await apiCall("/ai/generate/component", "POST", { repositoryId: repoId, prompt: "Create login page" }, auth);
    if (compRes.data.success && compRes.data.generation) {
      console.log("✅ TEST 2 PASSED: Component generated.");
    } else {
      console.log("❌ TEST 2 FAILED", compRes.data);
    }

    // 4. Generate Schema
    console.log("\n🧪 TEST 3: GENERATE SCHEMA");
    const schemaRes = await apiCall("/ai/generate/schema", "POST", { repositoryId: repoId, prompt: "Create User schema" }, auth);
    if (schemaRes.data.success && schemaRes.data.generation) {
      console.log("✅ TEST 3 PASSED: Schema generated.");
    } else {
      console.log("❌ TEST 3 FAILED", schemaRes.data);
    }

    // 5. Save Code to Repository
    console.log("\n🧪 TEST 4: SAVE CODE TO REPOSITORY");
    if (generationId) {
      const saveRes = await apiCall("/ai/generate/save", "POST", { generationId: generationId, branch: "main", fileName: "jwtMiddleware" }, auth);
      if (saveRes.data.success && saveRes.data.result) {
        console.log("✅ TEST 4 PASSED: File saved to repository tree at", saveRes.data.result.filePath);
      } else {
        console.log("❌ TEST 4 FAILED", saveRes.data);
      }
    } else {
      console.log("❌ TEST 4 SKIPPED: No generationId available.");
    }

    console.log("\n🎉 ALL AI CODE GENERATION TESTS COMPLETED!");

  } catch (error) {
    console.error("❌ TEST EXECUTION FAILED:", error.message);
  }
}

runTests();
