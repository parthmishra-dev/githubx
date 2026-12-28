/**
 * Safely extracts JSON from an LLM response string.
 * LLMs frequently wrap JSON in markdown blocks (e.g., ```json ... ```).
 */
class AIParserUtil {
  parseJSON(responseText) {
    if (typeof responseText !== 'string') {
      return responseText;
    }

    let cleanText = responseText.trim();
    
    // Remove markdown code blocks
    if (cleanText.startsWith('```json')) {
      cleanText = cleanText.substring(7);
    } else if (cleanText.startsWith('```')) {
      cleanText = cleanText.substring(3);
    }

    if (cleanText.endsWith('```')) {
      cleanText = cleanText.substring(0, cleanText.length - 3);
    }

    cleanText = cleanText.trim();

    try {
      return JSON.parse(cleanText);
    } catch (e) {
      console.error("AI Parser failed to parse JSON:", e.message);
      // Return null so the fallback chain knows it failed
      return null;
    }
  }
}

module.exports = new AIParserUtil();
