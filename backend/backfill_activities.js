require("dotenv").config();
const mongoose = require("mongoose");
const Repository = require("./src/models/repo.model");
const Activity = require("./src/models/activity.model");

mongoose.connect(process.env.MONGODB_URI).then(async () => {
  console.log("Connected to MongoDB.");
  const repos = await Repository.find();
  for (const repo of repos) {
    const existing = await Activity.findOne({ actionType: "REPO_CREATED", targetRepo: repo._id });
    if (!existing) {
      await Activity.create({
        user: repo.owner,
        actionType: "REPO_CREATED",
        targetRepo: repo._id,
        metadata: { repoName: repo.name },
        createdAt: repo.createdAt
      });
      console.log(`Created activity for repo: ${repo.name}`);
    }
  }
  console.log("Backfill complete.");
  process.exit(0);
}).catch(console.error);
