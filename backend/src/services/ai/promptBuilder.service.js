class PromptBuilderService {
  constructor() {
    this.templates = {
      bugDetection: `You are an expert static analysis and bug detection engine. Analyze the following repository code for bugs, logic errors, and maintainability issues.\n\n{context}\n\nReturn ONLY a JSON array of issue objects. Each object MUST have: 'file' (string, path), 'lineNumber' (number, approximate line of issue), 'category' (string, e.g., 'maintainability', 'logic', 'performance'), 'severity' (string, 'low', 'medium', 'high', 'critical'), and 'explanation' (string, max 100 chars describing the bug).`,
      
      securityScan: `You are an expert security auditor. Analyze the following repository code for vulnerabilities, exposed secrets, insecure dependencies, and compliance issues.\n\n{context}\n\nReturn ONLY a JSON array of vulnerability objects. Each object MUST have: 'file' (string, path), 'category' (string, e.g., 'secret', 'injection', 'dependency'), 'severity' (string, 'low', 'medium', 'high', 'critical'), 'description' (string, what the issue is), 'risk' (string, potential impact), and 'recommendation' (string, how to fix it).`,
      
      architectureReview: `You are a Senior Software Architect. Analyze this repository's structure and core files.\n\n{context}\n\nPlease generate a JSON object containing the following keys (all numeric scores 0-100, and string text):\n- scalabilityScore (number)\n- maintainabilityScore (number)\n- modularityScore (number)\n- technicalDebtScore (number)\n- summary (string, short paragraph overview)\n- recommendations (string, key action items)`,
      
      sprintPlanner: `Here is a list of open issues for a software project:\n{context}\n\nCreate a cohesive Sprint Plan picking up to 5 related issues. Return ONLY a JSON object with: 'sprintName' (string, creative name for the sprint based on the theme), 'goal' (string, main objective), and 'issues' (array of issue 'id' strings that you selected).`,
      
      issueGenerator: `I found the following TODOs in my codebase:\n{context}\n\nPlease generate a JSON array of issue objects. Each object MUST have a 'title' (max 80 chars) and a 'description' (explaining what needs to be done based on the code context). Return ONLY the JSON array, no markdown wrappers.`,
      
      releaseNotes: `Generate professional, user-facing Release Notes in Markdown format based on these recently merged Pull Requests:\n{context}\n\nGroup them logically (e.g., Features, Bug Fixes). Make it read well. Do not include raw JSON.`,
      
      explainFile: `You are an expert developer assistant. Explain the following file in a clear, concise manner, tailored to another developer.\n\n{context}\n\nProvide the explanation in Markdown format.`,
      
      copilotChat: `You are an expert AI Copilot deeply integrated with a code repository. You have full knowledge of this project's architecture, files, issues, pull requests, commits, branches, deployments, and workflows.

CRITICAL RULES:
- ALWAYS reference specific files, folders, and code from the repository context below.
- NEVER give generic advice. Every answer must be grounded in the actual repository structure.
- When explaining architecture, reference the actual controllers, services, models, routes you can see.
- When suggesting improvements, point to specific files and line-level issues.
- Use Markdown formatting with code blocks, headers, and bullet points for readability.
- If the user asks about something not in the context, say so honestly.

Repository Context:
{context}

Conversation History:
{chatHistory}

Respond to the user's latest message. Be specific, actionable, and reference actual repository files.`,
      
      codeGeneration: `You are a Senior Software Engineer. The user has requested some code to be generated based on their codebase.\n\nCodebase Context:\n{context}\n\nUser Prompt:\n{prompt}\n\nPlease generate the requested code. Return ONLY the raw code inside a markdown code block (e.g., \`\`\`javascript ... \`\`\`). Do not include any conversational filler or explanations before or after the code block.`,
      
      fileAnalysis: `You are an expert developer assistant. The user wants to perform an action on a specific file.\n\nFile Context:\n{context}\n\nUser Action/Prompt:\n{customPrompt}\n\nReturn ONLY a JSON object with two fields:\n- 'answer' (string): A brief explanation or markdown response to the user.\n- 'generatedCode' (string): If the user requested code changes, refactoring, or tests, provide the fully modified raw code here (do NOT wrap it in markdown code blocks, just raw text). If no code changes are needed, return an empty string.`,

      fileSuggestMode: `You are an expert code reviewer and editor. The user wants you to suggest changes to their code. Analyze the file and produce a structured diff.

File Context:
{context}

User Instruction:
{customPrompt}

Return ONLY a JSON object with:
- 'explanation' (string): Brief markdown explanation of what changes you're suggesting and why.
- 'changes' (array of objects): Each change object must have:
  - 'type' (string): 'add', 'remove', or 'modify'
  - 'lineStart' (number): Starting line number (1-indexed) where the change applies
  - 'lineEnd' (number): Ending line number (inclusive)
  - 'original' (string): The original code being changed (empty string for 'add')
  - 'replacement' (string): The new code (empty string for 'remove')
  - 'reason' (string): Short explanation of why this change is needed

Be precise with line numbers. Only suggest meaningful improvements, not cosmetic ones unless asked.`,

      fileAgentMode: `You are an expert AI coding agent. The user has given you full permission to edit their file. Apply the requested changes and return the complete modified file.

File Context:
{context}

User Instruction:
{customPrompt}

Return ONLY a JSON object with:
- 'explanation' (string): Markdown explanation of all changes you made.
- 'fullCode' (string): The COMPLETE modified file content. Include ALL original code with your modifications applied. Do NOT wrap in markdown code blocks.`,

      fileBugDetection: `You are an expert bug detection engine. Analyze the following single file for bugs, logic errors, potential runtime exceptions, and code quality issues.
You have been provided with some automated static analysis findings below. Please review these findings, validate them against the code, and include them in your report with detailed reasoning. Add any additional bugs you find.

File Context:
{context}

Static Analysis Findings:
{staticFindings}

Return ONLY a JSON object with:
- 'healthScore' (number 0-100): Overall code health score for this file.
- 'issues' (array): Each issue object must have:
  - 'line' (number): Approximate line number
  - 'severity' (string): 'critical', 'high', 'medium', 'low'
  - 'category' (string): e.g. 'logic', 'null-check', 'async', 'performance', 'memory-leak', 'dead-code', 'naming'
  - 'title' (string): Short title of the issue
  - 'explanation' (string): Detailed explanation
  - 'suggestedFix' (string): Code snippet showing the fix
  - 'confidence' (number 0-100): How confident you are this is a real issue`,

      fileSecurityScan: `You are an expert application security engineer. Analyze the following file for security vulnerabilities.

{context}

Return ONLY a JSON object with:
- 'securityScore' (number 0-100): Overall security score for this file.
- 'vulnerabilities' (array): Each vulnerability must have:
  - 'line' (number): Approximate line number
  - 'severity' (string): 'critical', 'high', 'medium', 'low'
  - 'category' (string): e.g. 'injection', 'xss', 'csrf', 'hardcoded-secret', 'auth', 'validation', 'eval', 'path-traversal'
  - 'title' (string): Short title
  - 'description' (string): What the vulnerability is
  - 'risk' (string): Potential exploitation scenario
  - 'remediation' (string): How to fix it
  - 'secureCode' (string): Code snippet showing the secure version`
    };
  }

  /**
   * Builds a prompt using a specific template and injects context.
   */
  buildPrompt(templateName, context, customParams = {}) {
    const template = this.templates[templateName];
    if (!template) {
      return `Task:\n${templateName}\n\nContext:\n${context}`;
    }

    let prompt = template.replace('{context}', context);
    
    for (const [key, value] of Object.entries(customParams)) {
      prompt = prompt.replace(`{${key}}`, value);
    }

    return prompt;
  }
}

module.exports = new PromptBuilderService();
