const aiExecutiveAssistantService = require("./aiExecutiveAssistant.service");

class ExecutiveReportingService {
  async generateExecutiveReport() {
    // Delegates to the AI Assistant to formulate the content
    return await aiExecutiveAssistantService.generateExecutiveSummary();
  }
}

module.exports = new ExecutiveReportingService();
