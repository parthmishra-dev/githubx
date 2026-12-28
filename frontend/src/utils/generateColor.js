export const generateColor = (seed = "") => `#${Array.from(seed).reduce((sum, char) => sum + char.charCodeAt(0), 0).toString(16).padStart(6, "0").slice(0, 6)}`;
