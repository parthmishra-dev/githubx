const Build = require("../models/build.model");
const realtimeService = require("./realtime.service");

class BuildService {
  async runBuild(repositoryId) {
    // 1. Simulate Framework Detection
    const detectedFramework = "Node.js (Express)";
    
    // 2. Create Build Record
    const build = await Build.create({
      repository: repositoryId,
      buildNumber: Math.floor(Math.random() * 1000),
      buildStatus: "IN_PROGRESS",
      logs: [`Detected framework: ${detectedFramework}`, `Starting container build...`]
    });

    realtimeService.io?.emit("build-started", { buildId: build._id });

    // 3. Simulate build execution delay (mocked immediately for API speed)
    build.logs.push("Fetching dependencies...");
    build.logs.push("Compiling source code...");
    build.logs.push("Build completed successfully.");
    build.buildStatus = "SUCCESS";
    build.artifacts = [`registry.example.com/repo-${repositoryId}:latest`];
    await build.save();

    realtimeService.io?.emit("build-completed", { buildId: build._id, status: "SUCCESS" });

    return build;
  }
}

module.exports = new BuildService();
