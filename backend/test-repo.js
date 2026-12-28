const mongoose = require('mongoose');

async function test() {
    const uri = 'mongodb://localhost:27017/githubx';
    await mongoose.connect(uri);
    const Repo = require('./src/models/repo.model');
    const repo = await Repo.findOne({});
    console.log("Repo ID:", repo?._id);
    await mongoose.disconnect();
}
test();

