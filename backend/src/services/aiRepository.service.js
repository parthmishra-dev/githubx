const AiConversation = require("../models/aiConversation.model");

class AiRepositoryService {

  /**
   * Non-streaming chat (legacy, kept for backwards compat).
   */
  async chatWithRepository(repositoryId, userId, question) {
    let conversation = await AiConversation.findOne({ repository: repositoryId, user: userId }).sort({ updatedAt: -1 });
    if (!conversation) {
      conversation = await AiConversation.create({
        repository: repositoryId,
        user: userId,
        title: question.substring(0, 60),
        messages: [{ role: "system", content: "You are a helpful AI Repository Assistant." }],
      });
    }

    conversation.messages.push({ role: "user", content: question });

    const recentMessages = conversation.messages.slice(-20);
    const chatHistory = recentMessages.map(m => `${m.role.toUpperCase()}: ${m.content}`).join("\n\n");

    const aiService = require("./ai.service");
    const repositoryContext = require("./ai/repositoryContext.service");
    const context = await repositoryContext.buildContext(repositoryId);

    const answer = await aiService.generate("copilotChat", context, { params: { chatHistory } }, false, { repository: repositoryId, user: userId });

    conversation.messages.push({ role: "assistant", content: answer });
    await conversation.save();
    return answer;
  }

  /**
   * Streaming chat with conversation management.
   * Accepts optional conversationId to continue an existing conversation.
   */
  async chatWithRepositoryStream(repositoryId, userId, question, res, conversationId = null) {
    let conversation;

    if (conversationId) {
      conversation = await AiConversation.findOne({ _id: conversationId, repository: repositoryId, user: userId });
    }

    if (!conversation) {
      conversation = await AiConversation.create({
        repository: repositoryId,
        user: userId,
        title: question.substring(0, 60),
        messages: [{ role: "system", content: "You are a helpful AI Repository Assistant." }],
      });
    }

    // Auto-set title from first user question if it's still default
    if (conversation.title === "New Conversation" && question) {
      conversation.title = question.substring(0, 60);
    }

    conversation.messages.push({ role: "user", content: question });

    const recentMessages = conversation.messages.slice(-20);
    const chatHistory = recentMessages.map(m => `${m.role.toUpperCase()}: ${m.content}`).join("\n\n");

    const aiService = require("./ai.service");
    const repositoryContext = require("./ai/repositoryContext.service");
    const context = await repositoryContext.buildContext(repositoryId);

    const fullAnswer = await aiService.generateStream(
      "copilotChat",
      context,
      { params: { chatHistory } },
      { repository: repositoryId, user: userId },
      res
    );

    if (fullAnswer) {
      conversation.messages.push({ role: "assistant", content: fullAnswer });
      await conversation.save();
    }

    return conversation._id;
  }

  async generateRepositorySummary(repositoryId) {
    const aiService = require("./ai.service");
    return await aiService.analyzeRepository(repositoryId, "explainFile", null, null);
  }

  async generateArchitectureAnalysis(repositoryId) {
    const aiService = require("./ai.service");
    return await aiService.analyzeRepository(repositoryId, "architectureReview", null, null);
  }

  async generateOnboardingGuide(repositoryId) {
    const aiService = require("./ai.service");
    const repositoryContext = require("./ai/repositoryContext.service");
    const context = await repositoryContext.buildContext(repositoryId);
    return await aiService.generate("copilotChat", context, { params: { chatHistory: "USER: Generate a comprehensive onboarding guide for new developers joining this project." } }, false);
  }

  async generateReadme(repositoryId) {
    const aiService = require("./ai.service");
    const repositoryContext = require("./ai/repositoryContext.service");
    const context = await repositoryContext.buildContext(repositoryId);
    return await aiService.generate("copilotChat", context, { params: { chatHistory: "USER: Generate a professional README.md for this repository." } }, false);
  }

  async detectDeadCode(repositoryId) {
    const aiService = require("./ai.service");
    const repositoryContext = require("./ai/repositoryContext.service");
    const context = await repositoryContext.buildContext(repositoryId);
    return await aiService.generate("copilotChat", context, { params: { chatHistory: "USER: Analyze the codebase and identify dead code, unused functions, and unused imports." } }, false);
  }

  async getTechStack(repositoryId) {
    const aiService = require("./ai.service");
    const repositoryContext = require("./ai/repositoryContext.service");
    const context = await repositoryContext.buildContext(repositoryId);
    return await aiService.generate("copilotChat", context, { params: { chatHistory: "USER: What is the tech stack of this repository? List frameworks, libraries, databases, and tools." } }, false);
  }

  async analyzeIssues(repositoryId) {
    const aiService = require("./ai.service");
    const repositoryContext = require("./ai/repositoryContext.service");
    const context = await repositoryContext.buildContext(repositoryId);
    return await aiService.generate("copilotChat", context, { params: { chatHistory: "USER: Analyze the open issues and summarize trends, blocked tasks, and critical items." } }, false);
  }

  async analyzePullRequests(repositoryId) {
    const aiService = require("./ai.service");
    const repositoryContext = require("./ai/repositoryContext.service");
    const context = await repositoryContext.buildContext(repositoryId);
    return await aiService.generate("copilotChat", context, { params: { chatHistory: "USER: Analyze the pull requests and summarize merged, open, and pending reviews." } }, false);
  }
}

module.exports = new AiRepositoryService();
