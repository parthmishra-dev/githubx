const mongoose = require("mongoose");
require("dotenv").config();
const teamService = require("./src/services/team.service");
const User = require("./src/models/user.model");

mongoose.connect(process.env.MONGODB_URI).then(async () => {
  const users = await User.find();
  if (users.length > 0) {
    const teams = await teamService.getAllTeams(users[0]._id);
    console.log(JSON.stringify(teams, null, 2));
  }
  process.exit();
}).catch(console.error);
