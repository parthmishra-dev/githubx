const yaml = require("js-yaml");

const parseWorkflow = (yamlContent) => {
  try {
    const parsed = yaml.load(yamlContent);
    
    if (!parsed || typeof parsed !== "object") {
      throw new Error("Invalid workflow YAML");
    }

    // Extract essential CI/CD properties
    const name = parsed.name || "Unnamed Workflow";
    
    // Extract triggers
    let triggers = [];
    if (parsed.on) {
      if (typeof parsed.on === "string") {
        triggers.push(parsed.on);
      } else if (Array.isArray(parsed.on)) {
        triggers = parsed.on;
      } else if (typeof parsed.on === "object") {
        triggers = Object.keys(parsed.on);
      }
    }

    // Extract jobs
    const jobs = [];
    if (parsed.jobs && typeof parsed.jobs === "object") {
      for (const [jobId, jobConfig] of Object.entries(parsed.jobs)) {
        jobs.push({
          name: jobId,
          type: "build", // Defaulting for simple simulation
          config: jobConfig
        });
      }
    }

    return {
      name,
      triggers,
      jobs
    };
  } catch (err) {
    throw new Error(`Failed to parse workflow YAML: ${err.message}`);
  }
};

module.exports = { parseWorkflow };
