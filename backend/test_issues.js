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
      const issues = await issueService.getRepositoryIssues('6a3c020f263e285028fb4ea4');
      console.log('Issues returned from service:', issues.length);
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
