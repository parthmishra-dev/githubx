const CodeTemplate = require("../models/codeTemplate.model");

class TemplateEngineService {
  async loadTemplate(name) {
    const template = await CodeTemplate.findOne({ name });
    if (!template) throw new Error("Template not found");
    return template;
  }

  async applyTemplate(templateId, variables = {}) {
    const template = await CodeTemplate.findById(templateId);
    if (!template) throw new Error("Template not found");

    let result = template.template;
    for (const [key, value] of Object.entries(variables)) {
      result = result.replace(new RegExp(`{{${key}}}`, "g"), value);
    }
    return result;
  }

  async customizeTemplate(baseCode, customizations) {
    // Advanced: AI can read baseCode and modify it based on customizations
    return baseCode + `\n// Customized with: ${customizations}`;
  }

  async saveTemplate(data) {
    return await CodeTemplate.create(data);
  }
}

module.exports = new TemplateEngineService();
