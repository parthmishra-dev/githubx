const mongoose = require('mongoose');
require('dotenv').config();

const Organization = require('./src/models/organization.model');
const OrganizationMember = require('./src/models/organizationMember.model');
const User = require('./src/models/user.model');
const organizationService = require('./src/services/organization.service');

async function test() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/githubclone');
  console.log("Connected to MongoDB");

  const userId = '6a3fe9d9deb42d7757f64933'; // From previous output
  const orgs = await organizationService.getAllOrganizations(userId);
  console.log(JSON.stringify(orgs, null, 2));

  process.exit(0);
}

test();
