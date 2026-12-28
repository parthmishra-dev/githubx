require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/user.model');
const jwt = require('jsonwebtoken');

async function testApi() {
    const uri = 'mongodb://localhost:27017/githubx';
    await mongoose.connect(uri);

    try {
        const user = await User.findOne();
        if (!user) { console.log("No user"); return; }
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET_KEY, { expiresIn: '1h' });

        const res = await fetch('http://localhost:3000/api/ai-generators/plan-sprint', {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}` 
            },
            body: JSON.stringify({ repositoryId: '667d4ccf110bebc21b33b006' })
        });
        
        const data = await res.json();
        console.log("Response:", res.status, data);

    } catch (e) {
        console.log("Failed:", e.message);
    }
    
    mongoose.disconnect();
}

testApi();

