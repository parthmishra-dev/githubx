const aiCodeGenerationService = require("../services/aiCodeGeneration.service");

class AiCodeGenerationController {
  async generateCode(req, res) {
    try {
      const { repositoryId, prompt } = req.body;
      const generation = await aiCodeGenerationService.generateBackendCode(repositoryId, req.user.id, prompt);
      return res.status(200).json({ success: true, generation });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  /**
   * File AI Assistant – supports suggest mode, agent mode, and legacy analyze mode.
   */
  async analyzeFile(req, res) {
    try {
      const { action, fileName, fileContent, customPrompt, mode, repositoryId } = req.body;
      let promptText = customPrompt || "";
      
      // Build the action prompt if no custom prompt provided
      if (!promptText) {
        switch (action) {
          case "explain":
            promptText = "Explain the following code in detail. What does each section do?";
            break;
          case "refactor":
            promptText = "Provide a refactored and cleaner version of the code. Provide the full code.";
            break;
          case "test":
            promptText = "Generate comprehensive unit tests for the following code. Provide the full test code.";
            break;
          case "optimize":
            promptText = "Optimize the performance of the following code. Provide the full optimized code.";
            break;
          case "fix":
            promptText = "Fix any bugs, errors, or issues in this code. Provide the corrected full code.";
            break;
          case "document":
            promptText = "Add comprehensive JSDoc/documentation comments to this code. Provide the full code.";
            break;
          case "secure":
            promptText = "Review this code for security issues and provide a secured version. Provide the full code.";
            break;
          case "types":
            promptText = "Add TypeScript type annotations to this code. Provide the full code.";
            break;
          default:
            promptText = "Analyze and improve this code according to best practices. Provide the full code.";
        }
      }

      const aiService = require("../services/ai.service");
      const repositoryContext = require("../services/ai/repositoryContext.service");

      // Build file-specific context
      let context;
      if (repositoryId) {
        context = await repositoryContext.buildFileContext(repositoryId, fileName, fileContent);
      } else {
        context = `## Target File: ${fileName}\n\`\`\`\n${fileContent}\n\`\`\``;
      }

      // Select template based on mode
      let templateName;
      let expectJson = true;

      if (mode === "suggest") {
        templateName = "fileSuggestMode";
      } else if (mode === "agent") {
        templateName = "fileAgentMode";
      } else {
        templateName = "fileAnalysis";
      }

      const response = await aiService.generate(
        templateName,
        context,
        { params: { customPrompt: promptText } },
        expectJson,
        { user: req.user.id, repository: repositoryId }
      );

      console.log("AnalyzeFile Response:", typeof response === "object" ? JSON.stringify(response).substring(0, 200) : response?.substring?.(0, 200));

      // Normalize response shape based on mode
      if (mode === "suggest") {
        return res.status(200).json({
          success: true,
          mode: "suggest",
          explanation: response.explanation || "",
          changes: response.changes || [],
        });
      } else if (mode === "agent") {
        return res.status(200).json({
          success: true,
          mode: "agent",
          explanation: response.explanation || "",
          fullCode: response.fullCode || "",
        });
      } else {
        return res.status(200).json({
          success: true,
          mode: "analyze",
          answer: response.answer || (typeof response === "string" ? response : ""),
          generatedCode: response.generatedCode || "",
        });
      }
    } catch (e) {
      console.error("AnalyzeFile Error:", e);
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  /**
   * File Bug Detector – scans a single file for bugs.
   */
  async scanFileBugs(req, res) {
    try {
      const { fileName, fileContent, repositoryId } = req.body;
      if (!fileName || !fileContent) {
        return res.status(400).json({ success: false, message: "fileName and fileContent are required" });
      }

      const aiService = require("../services/ai.service");
      const repositoryContext = require("../services/ai/repositoryContext.service");
      const staticAnalysisService = require("../services/staticAnalysis.service");

      let context;
      if (repositoryId) {
        context = await repositoryContext.buildFileContext(repositoryId, fileName, fileContent);
      } else {
        context = `## File: ${fileName}\n\`\`\`\n${fileContent}\n\`\`\``;
      }

      // Run static analysis
      const staticFindings = await staticAnalysisService.analyzeFile(fileName, fileContent);
      const staticFindingsText = staticFindings.length > 0 
        ? JSON.stringify(staticFindings, null, 2) 
        : "No automated findings.";

      const response = await aiService.generate(
        "fileBugDetection",
        context,
        { params: { staticFindings: staticFindingsText } },
        true,
        { user: req.user.id, repository: repositoryId }
      );

      return res.status(200).json({
        success: true,
        healthScore: response.healthScore || 0,
        issues: response.issues || [],
      });
    } catch (e) {
      console.error("ScanFileBugs Error:", e);
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  /**
   * File Security Scanner – scans a single file for vulnerabilities.
   */
  async scanFileSecurity(req, res) {
    try {
      const { fileName, fileContent, repositoryId } = req.body;
      if (!fileName || !fileContent) {
        return res.status(400).json({ success: false, message: "fileName and fileContent are required" });
      }

      const aiService = require("../services/ai.service");
      const repositoryContext = require("../services/ai/repositoryContext.service");

      let context;
      if (repositoryId) {
        context = await repositoryContext.buildFileContext(repositoryId, fileName, fileContent);
      } else {
        context = `## File: ${fileName}\n\`\`\`\n${fileContent}\n\`\`\``;
      }

      const response = await aiService.generate(
        "fileSecurityScan",
        context,
        {},
        true,
        { user: req.user.id, repository: repositoryId }
      );

      return res.status(200).json({
        success: true,
        securityScore: response.securityScore || 0,
        vulnerabilities: response.vulnerabilities || [],
      });
    } catch (e) {
      console.error("ScanFileSecurity Error:", e);
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async generateComponent(req, res) {
    try {
      const { repositoryId, prompt } = req.body;
      const generation = await aiCodeGenerationService.generateComponent(repositoryId, req.user.id, prompt);
      return res.status(200).json({ success: true, generation });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async generateSchema(req, res) {
    try {
      const { repositoryId, prompt } = req.body;
      const generation = await aiCodeGenerationService.generateSchema(repositoryId, req.user.id, prompt);
      return res.status(200).json({ success: true, generation });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async generateApi(req, res) {
    try {
      const { repositoryId, prompt } = req.body;
      const generation = await aiCodeGenerationService.generateApi(repositoryId, req.user.id, prompt);
      return res.status(200).json({ success: true, generation });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async generateTests(req, res) {
    try {
      const { repositoryId, prompt } = req.body;
      const generation = await aiCodeGenerationService.generateTests(repositoryId, req.user.id, prompt);
      return res.status(200).json({ success: true, generation });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async generateWorkflow(req, res) {
    try {
      const { repositoryId, prompt } = req.body;
      const generation = await aiCodeGenerationService.generateWorkflow(repositoryId, req.user.id, prompt);
      return res.status(200).json({ success: true, generation });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async generateReadme(req, res) {
    try {
      const { repositoryId, prompt } = req.body;
      const generation = await aiCodeGenerationService.generateReadme(repositoryId, req.user.id, prompt);
      return res.status(200).json({ success: true, generation });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async generateFeatureModule(req, res) {
    try {
      const { repositoryId, prompt } = req.body;
      const generation = await aiCodeGenerationService.generateFeatureModule(repositoryId, req.user.id, prompt);
      return res.status(200).json({ success: true, generation });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }

  async saveGeneratedFile(req, res) {
    try {
      const { generationId, branch, fileName } = req.body;
      const result = await aiCodeGenerationService.saveGeneratedFile(generationId, branch, fileName);
      return res.status(200).json({ success: true, result });
    } catch (e) {
      return res.status(500).json({ success: false, message: e.message });
    }
  }
}

module.exports = new AiCodeGenerationController();
