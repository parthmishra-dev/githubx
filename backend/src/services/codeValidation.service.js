class CodeValidationService {
  validateSyntax(code, language = "javascript") {
    // In a real application, you might use Babel, Acorn, or ESLint here.
    // For now, we apply basic heuristics.
    if (!code) return { valid: false, error: "Empty code" };
    
    if (language === "javascript" || language === "react") {
      const openBraces = (code.match(/{/g) || []).length;
      const closeBraces = (code.match(/}/g) || []).length;
      if (openBraces !== closeBraces) {
        return { valid: false, error: "Mismatched braces" };
      }
    }
    
    return { valid: true };
  }

  validateStructure(code, type) {
    if (type === "component") {
      if (!code.includes("function") && !code.includes("class") && !code.includes("=>")) {
        return { valid: false, error: "Missing component declaration" };
      }
    }
    return { valid: true };
  }
}

module.exports = new CodeValidationService();
