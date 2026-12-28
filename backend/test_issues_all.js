const mongoose = require('mongoose');
require('dotenv').config();

const mongoUri = process.env.MONGODB_URI;
if (!mongoUri) {
  console.error("MONGODB_URI is not defined in .env file");
  process.exit(1);
}

mongoose.connect(mongoUri)
  .then(async () => {
    const issueService = require('./src/services/issue.service.js');
    try {
      const issues = await issueService.getAllIssues('6a3c0051263e285028fb4e99');
      console.log('Issues returned from getAllIssues:', issues.length);
      console.log(JSON.stringify(issues, null, 2));
    } catch(e) {
      console.error('Error:', e.message);
    }
    process.exit(0);
  })
  .catch(err => {
    console.error("Failed to connect:", err);
    process.exit(1);
  });
