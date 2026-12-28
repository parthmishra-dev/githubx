const Workflow = require("../models/workflow.model");
const { parseWorkflow } = require("../utils/workflowParser");
const pipelineService = require("./pipeline.service");
const realtimeService = require("./realtime.service");
const fs = require("fs-extra");
const path = require("path");
const { getBranchPath } = require("./filesystem.service");

class WorkflowService {
  async createWorkflow(repositoryId, yamlContent, userId) {
    const parsed = parseWorkflow(yamlContent);

    // Default to 'manual' if no valid trigger found
    const trigger = parsed.triggers.length > 0 ? parsed.triggers[0] : "manual";

    const workflow = await Workflow.create({
      name: parsed.name,
      repository: repositoryId,
      trigger,
      status: "pending",
      jobs: parsed.jobs.map(j => ({ name: j.name, type: j.type, status: "pending" })),
      createdBy: userId,
    });

    return workflow;
  }

  async detectAndTriggerWorkflows(repositoryId, branch, event, userId) {
    try {
      const branchPath = getBranchPath(repositoryId, branch);
      const workflowsDir = path.join(branchPath, ".github", "workflows");
      
      const exists = await fs.pathExists(workflowsDir);
      if (!exists) return;

      const files = await fs.readdir(workflowsDir);
      for (const file of files) {
        if (file.endsWith(".yml") || file.endsWith(".yaml")) {
          const content = await fs.readFile(path.join(workflowsDir, file), "utf-8");
          const parsed = parseWorkflow(content);
          
          if (parsed.triggers.includes(event) || parsed.triggers.includes("push")) {
            const workflow = await this.createWorkflow(repositoryId, content, userId);
            await this.executeWorkflow(workflow._id);
          }
        }
      }
    } catch (error) {
      console.error("Failed to detect and trigger workflows:", error);
    }
  }

  async executeWorkflow(workflowId) {
    const workflow = await Workflow.findById(workflowId);
    if (!workflow) throw new Error("Workflow not found");

    // Enforce Enterprise RBAC Policies
    const rbacService = require("./rbac.service");
    // We assume the user triggering it is the one who created it for simplicity, 
    // or passed via a parameter in a real system. We use createdBy here.
    await rbacService.validateWorkflowAccess(workflow.repository, workflow.createdBy);

    if (workflow.status === "running") {
      throw new Error("Workflow is already running");
    }

    workflow.status = "running";
    workflow.startedAt = new Date();
    await workflow.save();

    // Emit workflow started
    realtimeService.io?.to(workflow.repository.toString()).emit("workflow:started", { workflowId });

    // Background job execution (Promises not awaited intentionally)
    this._runPipeline(workflow).catch(err => console.error("Pipeline crashed:", err));

    return workflow;
  }

  async _runPipeline(workflow) {
    let allSuccess = true;

    for (let i = 0; i < workflow.jobs.length; i++) {
      const job = workflow.jobs[i];
      
      // Update job status
      job.status = "running";
      job.startedAt = new Date();
      await workflow.save();
      realtimeService.io?.to(workflow.repository.toString()).emit("workflow:job-started", { workflowId: workflow._id, jobId: job._id });

      // Run job
      const result = await pipelineService.runJob(job, realtimeService, workflow._id, workflow.repository);

      // Save logs and status
      job.status = result.status;
      job.logs = result.logs;
      job.completedAt = new Date();
      
      workflow.logs.push(`[${job.name}] finished with status: ${result.status}`);
      await workflow.save();

      realtimeService.io?.to(workflow.repository.toString()).emit("workflow:job-completed", { 
        workflowId: workflow._id, 
        jobId: job._id,
        status: result.status 
      });

      if (result.status === "failed") {
        allSuccess = false;
        break; // Stop execution on first failure
      }
    }

    // Finalize workflow status
    workflow.status = allSuccess ? "success" : "failed";
    workflow.completedAt = new Date();
    await workflow.save();

    const finalEvent = allSuccess ? "workflow:completed" : "workflow:failed";
    realtimeService.io?.to(workflow.repository.toString()).emit(finalEvent, { workflowId: workflow._id });

    try {
      if (allSuccess && workflow.createdBy) {
        const notificationService = require("./notification.service");
        await notificationService.createNotification({
          recipient: workflow.createdBy,
          sender: null,
          type: "WORKFLOW_COMPLETED",
          title: "Workflow Completed",
          message: `Your workflow "${workflow.name}" completed successfully.`,
          metadata: { entityId: workflow._id, entityType: "Workflow" }
        });
      }
    } catch (e) {
      console.error("Workflow notification hook error:", e);
    }
  }

  async cancelWorkflow(workflowId) {
    const workflow = await Workflow.findById(workflowId);
    if (!workflow) throw new Error("Workflow not found");

    if (workflow.status !== "running" && workflow.status !== "pending") {
      throw new Error(`Cannot cancel workflow in ${workflow.status} state`);
    }

    workflow.status = "cancelled";
    workflow.completedAt = new Date();
    workflow.logs.push("Workflow cancelled by user.");

    // Update any running jobs
    for (let job of workflow.jobs) {
      if (job.status === "running" || job.status === "pending") {
        job.status = "cancelled";
      }
    }

    await workflow.save();
    realtimeService.io?.to(workflow.repository.toString()).emit("workflow:failed", { workflowId: workflow._id });

    return workflow;
  }

  async getWorkflowById(workflowId) {
    const wf = await Workflow.findById(workflowId).populate("createdBy", "username email");
    if (!wf) throw new Error("Workflow not found");
    return wf;
  }

  async getRepositoryWorkflows(repositoryId) {
    return await Workflow.find({ repository: repositoryId })
      .sort({ createdAt: -1 })
      .populate("createdBy", "username email");
  }
}

module.exports = new WorkflowService();
