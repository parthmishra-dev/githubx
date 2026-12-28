import apiClient from "./apiClient";

export const chatWithRepo = (repositoryId, question) => {
  return apiClient.post(`/api/ai/repository/chat/${repositoryId}`, { question });
};

export const generateCode = (repositoryId, prompt) => {
  return apiClient.post("/api/ai/generate/code", { repositoryId, prompt });
};

export const generateTests = (repositoryId, prompt) => {
  return apiClient.post("/api/ai/generate/test", { repositoryId, prompt });
};
