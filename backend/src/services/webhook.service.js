const workflowService = require("./workflow.service");
const filesystemService = require("./filesystem.service");

class WebhookService {
  async handleEvent(repositoryId, eventType, userId, branch = "main") {
    // Check if the repo has workflows.
    // In a real scenario, we would parse all files in .github/workflows/*.yml
    // For this simulation, we'll assume we can mock fetching them, or fetch a specific CI.yml
    
    try {
      // Attempt to read CI.yml
      let yamlContent = "";
      try {
        yamlContent = await filesystemService.readFile({
          repoId: repositoryId,
          branch,
          filePath: ".github/workflows/CI.yml"
        });
      } catch (err) {
        // If file doesn't exist, silently ignore, no CI configured.
        return;
      }

      if (yamlContent) {
        // We found a workflow, let's create and execute it
        const workflow = await workflowService.createWorkflow(repositoryId, yamlContent, userId);
        
        // If the workflow trigger matches the event type, execute it
        // Or if it's 'push' and we pushed
        if (workflow.trigger === eventType || workflow.trigger === "push") {
          await workflowService.executeWorkflow(workflow._id);
        }
      }
    } catch (error) {
      console.error(`Webhook Error processing event ${eventType}:`, error.message);
    }
  }
}

module.exports = new WebhookService();
