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
  console.log("🚀 STARTING CLOUD-NATIVE KUBERNETES PLATFORM TESTS...\n");

  try {
    const ts = Date.now();
    
    // 1. Setup User & Repository
    console.log("🧪 SEEDING DATA: REGISTER USER & CREATE REPOSITORY");
    const u = `k8stest_${Math.floor(Math.random()*10000)}`;
    const userRes = await apiCall("/auth/register", "POST", { username: u, email: `${u}@test.com`, password: "password123" });
    const token = userRes.data.token;
    const auth = { Authorization: `Bearer ${token}` };

    const repoRes = await apiCall("/repos/repo/create", "POST", {
      name: `k8s-repo-${ts}`,
      description: "Testing K8s Deployments",
      visibility: "public"
    }, auth);
    
    if (!repoRes.data.repository) {
      console.error("❌ Failed to create repo", repoRes.data);
      return;
    }
    const repoId = repoRes.data.repository._id;

    // 2. Build Container Image
    console.log("\n🧪 TEST 1: BUILD DOCKER CONTAINER");
    const buildRes = await apiCall(`/platform/containers/build/${repoId}`, "POST", null, auth);
    
    if (buildRes.data.success && buildRes.data.container) {
      console.log(`✅ TEST 1 PASSED: Container image built. Image: ${buildRes.data.container.image}`);
    } else {
      console.log("❌ TEST 1 FAILED", buildRes.data);
      return;
    }
    const containerId = buildRes.data.container._id;

    // 3. Create K8s Deployment
    console.log("\n🧪 TEST 2: CREATE KUBERNETES DEPLOYMENT");
    // Mocking clusterId with the repoId since we didn't spin up a full physical cluster DB object
    const clusterId = repoId; 
    
    const k8sRes = await apiCall(`/platform/kubernetes/deployments/${clusterId}`, "POST", {
      deploymentName: "backend-api-deployment",
      replicas: 3
    }, auth);

    if (k8sRes.data.success && k8sRes.data.deployment) {
      console.log(`✅ TEST 2 PASSED: K8s Deployment 'backend-api-deployment' scheduled with 3 replicas.`);
    } else {
      console.log("❌ TEST 2 FAILED", k8sRes.data);
      return; 
    }
    const deploymentId = k8sRes.data.deployment._id;

    // 4. Cluster Health
    console.log("\n🧪 TEST 3: CHECK CLUSTER HEALTH");
    const healthRes = await apiCall(`/platform/kubernetes/clusters/health/${clusterId}`, "GET", null, auth);
    if (healthRes.data.success && healthRes.data.health) {
      console.log(`✅ TEST 3 PASSED: Cluster Health check successful. Score: ${healthRes.data.health.healthScore}/100.`);
    } else {
      console.log("❌ TEST 3 FAILED", healthRes.data);
    }
    
    // 5. Autoscaling HPA
    console.log("\n🧪 TEST 4: CONFIGURE HPA AUTOSCALING (AI)");
    const hpaRes = await apiCall(`/platform/kubernetes/autoscaling/${deploymentId}`, "POST", null, auth);
    if (hpaRes.data.success && hpaRes.data.policy) {
      console.log(`✅ TEST 4 PASSED: Autoscaling configured. AI generated policy constraints!`);
    } else {
      console.log("❌ TEST 4 FAILED", hpaRes.data);
    }

    console.log("\n🎉 ALL CLOUD-NATIVE KUBERNETES PLATFORM TESTS COMPLETED!");

  } catch (error) {
    console.error("❌ TEST EXECUTION FAILED:", error.message);
  }
}

runTests();
