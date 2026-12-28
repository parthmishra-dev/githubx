const mongoose = require('mongoose');

async function test() {
    const uri = 'mongodb://localhost:27017/githubx';
    await mongoose.connect(uri);
    
    try {
        require('./src/models/user.model'); // Register User model
        const Branch = require('./src/models/branch.model');
        const Repo = require('./src/models/repo.model');
        const repo = await Repo.findOne();
        console.log("Repo found:", repo?.name, repo?._id);

        if (repo) {
            const branches = await Branch.find({
                repository: repo._id,
                status: "active",
            }).populate("createdBy", "username email").sort({ createdAt: -1 });
            
            console.log("Branches:", branches);
        }
    } catch (e) {
        console.error("Error:", e);
    } finally {
        await mongoose.disconnect();
    }
}
test();

