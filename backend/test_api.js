require("dotenv").config();
const axios = require("axios");

async function testActivity() {
  try {
    const loginRes = await axios.post("http://localhost:3000/api/users/login", {
      email: "admin@example.com", // wait, what's admin's email?
      password: "password"
    });
    const token = loginRes.data.token;
    console.log("Logged in");
    
    const activityRes = await axios.get("http://localhost:3000/api/activity", {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log(activityRes.data);
  } catch (err) {
    console.error(err.response?.data || err.message);
  }
}

testActivity();
