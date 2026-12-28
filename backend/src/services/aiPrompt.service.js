class AIPromptService {
  buildRepositorySummaryPrompt(contextText) {
    return `Analyze the following repository structure and files to generate a comprehensive summary including Name, Description, Purpose, Architecture, Tech Stack, and Features.

Repository Context:
${contextText}

Generate summary:`;
  }

  buildArchitecturePrompt(contextText) {
    return `Analyze the following repository context and describe the software architecture in detail. Explain how the frontend (if any), API routes, controllers, services, and database interact.

Repository Context:
${contextText}

Generate architecture analysis:`;
  }

  buildReadmePrompt(contextText) {
    return `Based on the following repository context, generate a complete, professional README.md file including Installation, Features, and Architecture Summary.

Repository Context:
${contextText}

Generate README:`;
  }

  buildOnboardingPrompt(contextText) {
    return `Using the following repository context, generate a comprehensive Developer Onboarding Guide including environment setup, startup commands, testing workflow, and deployment workflow.

Repository Context:
${contextText}

Generate Onboarding Guide:`;
  }

  buildDeadCodePrompt(contextText) {
    return `Analyze the following repository context and identify any potential dead code, unused services, unused routes, or unused files.

Repository Context:
${contextText}

Identify dead code:`;
  }

  buildQuestionAnswerPrompt(question, contextText, chatHistory) {
    let historyText = chatHistory.map(m => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`).join("\n");
    return `You are a knowledgeable AI Repository Assistant.
Use the repository context and previous chat history to answer the user's question accurately.

Repository Context:
${contextText}

Chat History:
${historyText}

User Question: ${question}

Answer:`;
  }
}

module.exports = new AIPromptService();
