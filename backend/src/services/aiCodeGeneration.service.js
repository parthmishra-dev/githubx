const AiGeneration = require("../models/aiGeneration.model");
const llmGenerationService = require("./llmGeneration.service");
const codeValidationService = require("./codeValidation.service");
const repositoryGenerationService = require("./repositoryGeneration.service");
const filesystemService = require("./filesystem.service");
const realtimeService = require("./realtime.service");

class AiCodeGenerationService {
  async _orchestrateGeneration(repositoryId, userId, prompt, generationType) {
    realtimeService.io?.to(`repository:${repositoryId}`).emit("ai:generation-started", { type: generationType });

    const contextPrompt = await repositoryGenerationService.applyRepositoryContext(repositoryId, prompt);
    const code = await llmGenerationService.generateCode(contextPrompt);
    
    const syntaxCheck = codeValidationService.validateSyntax(code, generationType === "component" ? "react" : "javascript");
    const structCheck = codeValidationService.validateStructure(code, generationType);
    
    if (!syntaxCheck.valid || !structCheck.valid) {
      throw new Error(`Code validation failed: ${syntaxCheck.error || structCheck.error}`);
    }

    const generation = await AiGeneration.create({
      repository: repositoryId,
      user: userId,
      prompt,
      generationType,
      generatedCode: code,
      status: "generated",
    });

    realtimeService.io?.to(`repository:${repositoryId}`).emit("ai:generation-completed", { id: generation._id });
    return generation;
  }

  async generateBackendCode(repositoryId, userId, prompt) {
    return this._orchestrateGeneration(repositoryId, userId, prompt, "code");
  }

  async generateComponent(repositoryId, userId, prompt) {
    return this._orchestrateGeneration(repositoryId, userId, prompt, "component");
  }

  async generateSchema(repositoryId, userId, prompt) {
    return this._orchestrateGeneration(repositoryId, userId, prompt, "schema");
  }

  async generateApi(repositoryId, userId, prompt) {
    return this._orchestrateGeneration(repositoryId, userId, prompt, "api");
  }

  async generateTests(repositoryId, userId, prompt) {
    return this._orchestrateGeneration(repositoryId, userId, prompt, "test");
  }

  async generateWorkflow(repositoryId, userId, prompt) {
    return this._orchestrateGeneration(repositoryId, userId, prompt, "workflow");
  }
  
  async generateReadme(repositoryId, userId, prompt) {
    return this._orchestrateGeneration(repositoryId, userId, prompt, "readme");
  }

  async generateFeatureModule(repositoryId, userId, prompt) {
    return this._orchestrateGeneration(repositoryId, userId, prompt, "module");
  }

  async saveGeneratedFile(generationId, branch = "main", customFileName = null) {
    const generation = await AiGeneration.findById(generationId);
    if (!generation) throw new Error("Generation not found");

    const fileName = customFileName || `generated_${generation.generationType}_${Date.now()}`;
    const filePath = await repositoryGenerationService.suggestFileLocation(generation.repository, generation.generationType, fileName);
    
    // Convert leading slash to relative path for filesystem service
    const normalizedPath = filePath.startsWith("/") ? filePath.substring(1) : filePath;

    await filesystemService.createFile({
      repoId: generation.repository,
      branch: branch,
      filePath: normalizedPath,
      content: generation.generatedCode
    });

    generation.status = "saved";
    await generation.save();

    realtimeService.io?.to(`repository:${generation.repository}`).emit("ai:file-saved", { filePath: normalizedPath });

    return { filePath: normalizedPath, generation };
  }
}

module.exports = new AiCodeGenerationService();
