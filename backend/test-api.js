const mongoose = require('mongoose');

async function testApi() {
    const uri = 'mongodb://localhost:27017/githubx';
    await mongoose.connect(uri);

    try {
        const Repo = require('./src/models/repo.model');
        const repo = await Repo.findOne();
        if (!repo) {
            console.log("No repo found.");
            return;
        }

        const User = require('./src/models/user.model');
        const admin = await User.findOne({ username: 'admin' });

        if (!admin) {
            console.log("No admin found.");
            return;
        }
        console.log("Repo ID:", repo._id);

        const jwt = require('jsonwebtoken');
        const token = jwt.sign({ id: admin._id, email: admin.email, role: admin.role }, 'mySecretKey', { expiresIn: '1d' });

        console.log("Making request to /api/branches/repository/" + repo._id);
        const res = await fetch(`http://localhost:3000/api/branches/repository/${repo._id}`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });
        
        const data = await res.json();
        console.log("Response status:", res.status);
        console.log("Response data:", data);

    } catch (e) {
        console.error("HTTP Error:", e);
    } finally {
        await mongoose.disconnect();
    }
}
testApi();

