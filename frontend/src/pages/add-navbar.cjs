const fs = require('fs');
const path = require('path');

const pages = [
  "Organizations.jsx",
  "OrganizationProfile.jsx",
  "OrganizationSettings.jsx",
  "OrganizationMembers.jsx",
  "OrganizationRepositories.jsx",
  "OrganizationProjects.jsx",
  "Projects.jsx",
  "ProjectDetail.jsx",
  "Teams.jsx",
  "TeamDetail.jsx",
  "TeamSettings.jsx"
];

for (const file of pages) {
  const filePath = path.join(__dirname, file);
  if (!fs.existsSync(filePath)) continue;

  let content = fs.readFileSync(filePath, 'utf-8');

  // Check if Navbar is already imported
  if (content.includes('import Navbar from')) continue;

  // 1. Add import statement
  content = content.replace(/import React(.*?)\n/, "import React$1\nimport Navbar from '../components/common/Navbar';\n");

  // 2. Add <Navbar />. We look for return (\n    <div className=... or return (\n      <div className=...
  // A simple way is to replace `return (\n    <div` with `return (\n    <>\n      <Navbar />\n      <div`
  // And replace `\n  );\n};` with `\n    </>\n  );\n};`
  
  content = content.replace(/return \(\s*<div/, "return (\n    <>\n      <Navbar />\n      <div");
  content = content.replace(/<\/div>\s*\);\s*};/, "</div>\n    </>\n  );\n};");

  fs.writeFileSync(filePath, content);
  console.log(`Updated ${file}`);
}
