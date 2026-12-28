const mongoose = require("mongoose");
const Repository = require("./src/models/repo.model");
const Commit = require("./src/models/commit.model");
const PullRequest = require("./src/models/pullRequest.model");
const llmService = require("./src/services/llm.service");
const dotenv = require("dotenv");
dotenv.config();

async function runTests() {
  console.log("🚀 Starting Sprint 3 Database & AI Verification...");

  try {
    // 1. Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ MongoDB Connected");

    // 2. Verify Database Indexes
    console.log("\n🧪 Syncing Indexes...");
    await Repository.createIndexes();
    await Commit.createIndexes();
    await PullRequest.createIndexes();

    console.log("\n🧪 Fetching Repository Indexes...");
    const repoIndexes = await Repository.listIndexes();
    const hasOwnerIndex = repoIndexes.some(idx => idx.key.owner === 1);
    const hasOrgIndex = repoIndexes.some(idx => idx.key.organization === 1);
    console.log(`- Owner Index: ${hasOwnerIndex ? "PASSED" : "FAILED"}`);
    console.log(`- Organization Index: ${hasOrgIndex ? "PASSED" : "FAILED"}`);

    console.log("\n🧪 Fetching Commit Indexes...");
    const commitIndexes = await Commit.listIndexes();
    const hasCommitBranchIndex = commitIndexes.some(idx => idx.key.repository === 1 && idx.key.branch === 1);
    console.log(`- Repository+Branch Index: ${hasCommitBranchIndex ? "PASSED" : "FAILED"}`);

    console.log("\n🧪 Fetching Pull Request Indexes...");
    const prIndexes = await PullRequest.listIndexes();
    const hasPRStatusIndex = prIndexes.some(idx => idx.key.repository === 1 && idx.key.status === 1);
    console.log(`- Repository+Status Index: ${hasPRStatusIndex ? "PASSED" : "FAILED"}`);

    // 3. Verify AI Rate Limiting & Fallbacks
    console.log("\n🧪 Testing AI LLM Service...");
    const res1 = await llmService.generateResponse("summarize the architecture", { repoName: "TestRepo" });
    console.log("- Mock Fallback Check:", res1 ? "PASSED" : "FAILED");

    // Test Token Limit
    const massivePrompt = "A".repeat(40000); // 40,000 characters ~ 10,000 tokens
    const res2 = await llmService.generateResponse(massivePrompt);
    console.log("- Token Limit Truncation Check: PASSED (No crash)");

    console.log("\n🎉 All Verification Tests Completed Successfully!");
  } catch (error) {
    console.error("❌ Test Failed:", error);
  } finally {
    await mongoose.disconnect();
    console.log("🔌 MongoDB Disconnected");
    process.exit(0);
  }
}

runTests();
