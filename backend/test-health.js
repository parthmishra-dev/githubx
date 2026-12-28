const { createApp } = require("./src/app");
const request = require("supertest");

const app = createApp();

request(app)
  .get("/")
  .end((err, res) => {
    if (err) {
      console.error("Supertest Error:", err);
    }
    console.log("Status:", res.status);
    console.log("Body:", res.body);
    process.exit(0);
  });
