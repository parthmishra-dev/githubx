const aiRepositoryService = require("../services/aiRepository.service");

class AiRepositoryController {
  async chatWithRepository(req, res) {
    try {
      const { question, conversationId } = req.body;
      if (!question) throw new Error("Question is required");
      
      // Set up SSE headers
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      
      // Flush headers immediately
      res.flushHeaders();

      // Delegate to stream service
      const convId = await aiRepositoryService.chatWithRepositoryStream(req.params.repositoryId, req.user.id, question, res, conversationId);
      
      // Note: res.end() is called inside aiService.generateStream, so we don't return anything here.
    } catch (error) {
      if (!res.headersSent) {
        return res.status(500).json({ success: false, message: error.message });
      } else {
        res.write(`data: ${JSON.stringify({ error: error.message })}\n\n`);
        res.end();
      }
    }
  }

  async generateRepositorySummary(req, res) {
    try {
      const summary = await aiRepositoryService.generateRepositorySummary(req.params.repositoryId);
      return res.status(200).json({ success: true, summary });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async generateArchitectureAnalysis(req, res) {
    try {
      const architecture = await aiRepositoryService.generateArchitectureAnalysis(req.params.repositoryId);
      return res.status(200).json({ success: true, architecture });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async generateOnboardingGuide(req, res) {
    try {
      const guide = await aiRepositoryService.generateOnboardingGuide(req.params.repositoryId);
      return res.status(200).json({ success: true, guide });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async generateReadme(req, res) {
    try {
      const readme = await aiRepositoryService.generateReadme(req.params.repositoryId);
      return res.status(200).json({ success: true, readme });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async detectDeadCode(req, res) {
    try {
      const deadCode = await aiRepositoryService.detectDeadCode(req.params.repositoryId);
      return res.status(200).json({ success: true, deadCode });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async getTechStack(req, res) {
    try {
      const techStack = await aiRepositoryService.getTechStack(req.params.repositoryId);
      return res.status(200).json({ success: true, techStack });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async analyzeIssues(req, res) {
    try {
      const analysis = await aiRepositoryService.analyzeIssues(req.params.repositoryId);
      return res.status(200).json({ success: true, analysis });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async analyzePullRequests(req, res) {
    try {
      const analysis = await aiRepositoryService.analyzePullRequests(req.params.repositoryId);
      return res.status(200).json({ success: true, analysis });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }
}

module.exports = new AiRepositoryController();
