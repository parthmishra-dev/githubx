const Environment = require("../models/environment.model");

class EnvironmentService {
  async createEnvironment(repositoryId, name) {
    const env = await Environment.create({
      repository: repositoryId,
      name,
      variables: []
    });
    return env;
  }

  async manageVariables(environmentId, variablesArray) {
    const env = await Environment.findById(environmentId);
    if (!env) throw new Error("Environment not found");

    env.variables = variablesArray;
    await env.save();
    return env;
  }
}

module.exports = new EnvironmentService();
