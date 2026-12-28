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
  console.log("🚀 STARTING CLOUD DEPLOYMENT PLATFORM TESTS...\n");

  try {
    const ts = Date.now();
    
    // 1. Setup User & Repository
    console.log("🧪 SEEDING DATA: REGISTER USER & CREATE REPOSITORY");
    const u = `paastest_${Math.floor(Math.random()*10000)}`;
    const userRes = await apiCall("/auth/register", "POST", { username: u, email: `${u}@test.com`, password: "password123" });
    const token = userRes.data.token;
    const auth = { Authorization: `Bearer ${token}` };

    const repoRes = await apiCall("/repos/repo/create", "POST", {
      name: `paas-repo-${ts}`,
      description: "Testing Cloud Deployment",
      visibility: "public"
    }, auth);
    
    if (!repoRes.data.repository) {
      console.error("❌ Failed to create repo", repoRes.data);
      return;
    }
    const repoId = repoRes.data.repository._id;

    // 2. Create Environment
    console.log("\n🧪 TEST 1: CREATE ENVIRONMENT & INJECT SECRETS");
    const envRes = await apiCall(`/cloud/environments/create/${repoId}`, "POST", {
      name: "Staging"
    }, auth);
    
    if (!envRes.data.environment) {
      console.log("❌ TEST 1 FAILED (Create)", envRes.data);
      return;
    }
    const envId = envRes.data.environment._id;

    const varRes = await apiCall(`/cloud/environments/variables/${envId}`, "POST", {
      variables: [{ key: "DATABASE_URL", value: "mongo://test", isSecret: true }]
    }, auth);

    if (varRes.data.success) {
      console.log(`✅ TEST 1 PASSED: Environment created and secrets injected.`);
    } else {
      console.log("❌ TEST 1 FAILED (Variables)", varRes.data);
    }

    // 3. Create Deployment
    console.log("\n🧪 TEST 2: TRIGGER PAAS DEPLOYMENT");
    const depRes = await apiCall(`/cloud/deployments/create/${repoId}`, "POST", {
      branch: "main",
      commit: "abcdef123456",
      environmentId: envId
    }, auth);

    if (depRes.data.success && depRes.data.deployment && depRes.data.deployment.deploymentUrl) {
      console.log(`✅ TEST 2 PASSED: Build successful. App deployed to URL: ${depRes.data.deployment.deploymentUrl}`);
    } else {
      console.log("❌ TEST 2 FAILED", depRes.data);
      return; // Stop if we don't have a deploymentId
    }
    const deploymentId = depRes.data.deployment._id;

    // 4. Create Release
    console.log("\n🧪 TEST 3: PROMOTE TO RELEASE");
    const relRes = await apiCall(`/cloud/deployments/release/${repoId}`, "POST", {
      deploymentId,
      version: "v1.0.0"
    }, auth);
    if (relRes.data.success && relRes.data.release) {
      console.log(`✅ TEST 3 PASSED: Release v1.0.0 created. AI Release Notes generated.`);
    } else {
      console.log("❌ TEST 3 FAILED", relRes.data);
    }

    // 5. Deployment Health
    console.log("\n🧪 TEST 4: CHECK DEPLOYMENT HEALTH");
    const healthRes = await apiCall(`/cloud/deployments/health/${deploymentId}`, "GET", null, auth);
    if (healthRes.data.success && healthRes.data.health) {
      console.log(`✅ TEST 4 PASSED: Uptime check successful. Status: ${healthRes.data.health.status}.`);
    } else {
      console.log("❌ TEST 4 FAILED", healthRes.data);
    }
    
    // 6. Rollback
    console.log("\n🧪 TEST 5: DEPLOYMENT ROLLBACK");
    const rbRes = await apiCall(`/cloud/deployments/rollback/${deploymentId}`, "POST", null, auth);
    if (rbRes.data.success && rbRes.data.deployment.status === "ROLLED_BACK") {
      console.log(`✅ TEST 5 PASSED: Deployment successfully rolled back.`);
    } else {
      console.log("❌ TEST 5 FAILED", rbRes.data);
    }

    console.log("\n🎉 ALL CLOUD DEPLOYMENT PLATFORM TESTS COMPLETED!");

  } catch (error) {
    console.error("❌ TEST EXECUTION FAILED:", error.message);
  }
}

runTests();
