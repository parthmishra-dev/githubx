const fs = require("fs");
const path = require("path");

const generatePostmanCollection = () => {
  const collection = {
    info: {
      name: "Advanced GitHub Clone Platform API",
      description: "Complete API Collection for the Platform, including Authentication, CI/CD, AIOps, Observability, and Platform Command Center.",
      schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
    },
    item: [
      {
        name: "Authentication",
        item: [
          {
            name: "Register",
            request: {
              method: "POST",
              url: { raw: "{{baseUrl}}/api/auth/register", host: ["{{baseUrl}}"], path: ["api", "auth", "register"] },
              body: { mode: "raw", raw: JSON.stringify({ username: "testuser", email: "test@example.com", password: "Password123!" }), options: { raw: { language: "json" } } }
            }
          },
          {
            name: "Login",
            request: {
              method: "POST",
              url: { raw: "{{baseUrl}}/api/auth/login", host: ["{{baseUrl}}"], path: ["api", "auth", "login"] },
              body: { mode: "raw", raw: JSON.stringify({ email: "test@example.com", password: "Password123!" }), options: { raw: { language: "json" } } }
            }
          }
        ]
      },
      {
        name: "Platform Command Center",
        item: [
          {
            name: "Get Global Overview",
            request: {
              method: "GET",
              header: [{ key: "Authorization", value: "Bearer {{token}}" }],
              url: { raw: "{{baseUrl}}/api/platform/command-center/overview", host: ["{{baseUrl}}"], path: ["api", "platform", "command-center", "overview"] }
            }
          },
          {
            name: "Get Executive Report",
            request: {
              method: "GET",
              header: [{ key: "Authorization", value: "Bearer {{token}}" }],
              url: { raw: "{{baseUrl}}/api/platform/command-center/executive", host: ["{{baseUrl}}"], path: ["api", "platform", "command-center", "executive"] }
            }
          },
          {
            name: "Generate AI Board Report",
            request: {
              method: "POST",
              header: [{ key: "Authorization", value: "Bearer {{token}}" }],
              url: { raw: "{{baseUrl}}/api/platform/command-center/reports/executive", host: ["{{baseUrl}}"], path: ["api", "platform", "command-center", "reports", "executive"] }
            }
          }
        ]
      },
      {
        name: "Observability",
        item: [
          {
            name: "Get System Telemetry",
            request: {
              method: "GET",
              header: [{ key: "Authorization", value: "Bearer {{token}}" }],
              url: { raw: "{{baseUrl}}/api/platform/observability/telemetry", host: ["{{baseUrl}}"], path: ["api", "platform", "observability", "telemetry"] }
            }
          }
        ]
      },
      {
        name: "Security & Compliance",
        item: [
          {
            name: "Get Compliance Report",
            request: {
              method: "GET",
              header: [{ key: "Authorization", value: "Bearer {{token}}" }],
              url: { raw: "{{baseUrl}}/api/platform/compliance/reports", host: ["{{baseUrl}}"], path: ["api", "platform", "compliance", "reports"] }
            }
          }
        ]
      }
    ],
    variable: [
      { key: "baseUrl", value: "http://localhost:3000" },
      { key: "token", value: "" }
    ]
  };

  const outputPath = path.join(__dirname, "..", "postman_collection.json");
  fs.writeFileSync(outputPath, JSON.stringify(collection, null, 2));
  console.log(`✅ Postman Collection generated at ${outputPath}`);
};

generatePostmanCollection();
