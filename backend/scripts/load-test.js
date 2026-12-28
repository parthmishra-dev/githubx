const autocannon = require("autocannon");

async function runLoadTest() {
  console.log("🚀 Starting Autocannon Load Tests against Backend API...");

  const stages = [
    { connections: 10, duration: 5, name: "10 Users" },
    { connections: 100, duration: 10, name: "100 Users" },
    { connections: 500, duration: 10, name: "500 Users" },
  ];

  for (const stage of stages) {
    console.log(`\n==============================================`);
    console.log(`🧪 Running Phase: ${stage.name} (${stage.connections} connections for ${stage.duration}s)`);
    
    const result = await autocannon({
      url: "http://localhost:3000/api/platform/command-center/overview",
      connections: stage.connections,
      pipelining: 1,
      duration: stage.duration,
      // We test a generic route without auth to measure bare metal HTTP + Express throughput. 
      // If auth is required, we can inject a dummy Bearer token, but 401s still exercise the router & security middlewares.
      headers: {
        Authorization: "Bearer LOAD_TEST_TOKEN"
      }
    });

    console.log(`✅ Phase Complete: ${stage.name}`);
    console.log(`- Requests/sec: ${result.requests.average}`);
    console.log(`- Latency (avg): ${result.latency.average} ms`);
    console.log(`- Total Requests: ${result.requests.total}`);
    console.log(`- Errors: ${result.errors}`);
    console.log(`- Timeouts: ${result.timeouts}`);
  }

  console.log("\n🎉 Load Testing Complete!");
}

runLoadTest().catch(console.error);
