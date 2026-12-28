require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./src/models/user.model");
const Activity = require("./src/models/activity.model");

mongoose.connect(process.env.MONGODB_URI).then(async () => {
  console.log("Connected to MongoDB.");
  
  const admin = await User.findOne({ username: 'admin' });
  if (!admin) {
    console.log("Admin user not found.");
    process.exit(0);
  }
  console.log("Admin followedUsers:", admin.followedUsers);
  
  const activities = await Activity.find({
    user: { $in: [admin._id, ...(admin.followedUsers || [])] }
  });
  
  console.log("Activities found for admin:", activities.length);
  console.log(activities);

  process.exit(0);
}).catch(console.error);
