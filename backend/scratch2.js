const mongoose = require("mongoose");
require("dotenv").config();
const TeamMember = require("./src/models/teamMember.model");
const Team = require("./src/models/team.model");

mongoose.connect(process.env.MONGODB_URI).then(async () => {
  const team = await Team.findOne({ name: "frontend" });
  if (team) {
    const members = await TeamMember.find({ team: team._id });
    const count = await TeamMember.countDocuments({ team: team._id });
    console.log("Find count:", members.length);
    console.log("Count documents:", count);
  }
  process.exit();
}).catch(console.error);
