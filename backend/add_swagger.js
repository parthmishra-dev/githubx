const fs = require('fs');
const path = require('path');

const routesDir = path.join(__dirname, 'src', 'routes');

fs.readdirSync(routesDir).forEach(file => {
  if (file.endsWith('.js') && file !== 'index.routes.js') {
    const filePath = path.join(routesDir, file);
    let content = fs.readFileSync(filePath, 'utf-8');
    
    // Check if it already has swagger annotations
    if (!content.includes('@swagger')) {
      const moduleName = file.replace('.routes.js', '');
      const tag = moduleName.charAt(0).toUpperCase() + moduleName.slice(1);
      
      let newContent = `/**\n * @swagger\n * tags:\n *   name: ${tag}\n *   description: ${tag} management API\n */\n` + content;
      
      // Basic regex to find router.get, router.post, etc.
      // Not perfect but adds base structure
      const methodRegex = /router\.(get|post|put|delete|patch)\(\s*["']([^"']+)["']/g;
      
      let modified = newContent.replace(methodRegex, (match, method, endpoint) => {
        return `
/**
 * @swagger
 * /api/${moduleName}${endpoint === '/' ? '' : endpoint}:
 *   ${method}:
 *     summary: ${method.toUpperCase()} ${endpoint}
 *     tags: [${tag}]
 *     responses:
 *       200:
 *         description: Success
 */
${match}`;
      });
      
      fs.writeFileSync(filePath, modified);
      console.log(`Added swagger docs to ${file}`);
    }
  }
});
