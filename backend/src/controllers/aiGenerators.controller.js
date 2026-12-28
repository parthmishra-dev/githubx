const aiGeneratorsService = require("../services/aiGenerators.service");

class AiGeneratorsController {
  async generateIssuesFromTodos(req, res) {
    try {
      const { repositoryId } = req.body;
      const issues = await aiGeneratorsService.generateIssuesFromTodos(repositoryId, req.user.id);
      return res.status(200).json({ success: true, issues });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async planSprint(req, res) {
    try {
      const { repositoryId } = req.body;
      const plan = await aiGeneratorsService.planSprint(repositoryId, req.user.id);
      return res.status(200).json({ success: true, plan });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  async generateReleaseNotes(req, res) {
    try {
      const { repositoryId } = req.body;
      const releaseNotes = await aiGeneratorsService.generateReleaseNotes(repositoryId, req.user.id);
      return res.status(200).json({ success: true, releaseNotes });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }
}

module.exports = new AiGeneratorsController();
