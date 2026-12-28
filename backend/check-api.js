const axios = require('axios');
const mongoose = require('mongoose');
const User = require('./src/models/user.model');
require('dotenv').config();

async function check() {
  await mongoose.connect(process.env.MONGODB_URI);
  const user = await User.findOne();
  
  // mock req and res to see what gets serialized
  const teamService = require('./src/services/team.service');
  const teams = await teamService.getAllTeams(user._id);
  
  // this is what express does
  console.log(JSON.stringify({ success: true, teams }));
  process.exit(0);
}
check();
