const mongoose = require('mongoose');
require('dotenv').config();

mongoose.connect(process.env.MONGODB_URI).then(async () => {
  const PullRequest = require('./src/models/pullRequest.model');
  const res1 = await PullRequest.updateMany({status: 'open'}, { $set: {status: 'OPEN'} });
  const res2 = await PullRequest.updateMany({status: 'merged'}, { $set: {status: 'MERGED'} });
  const res3 = await PullRequest.updateMany({status: 'closed'}, { $set: {status: 'CLOSED'} });
  console.log('Fixed DB statuses:', res1, res2, res3);
  process.exit(0);
}).catch(console.error);
