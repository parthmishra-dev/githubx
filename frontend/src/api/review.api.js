import apiClient from "./apiClient";

export const analyzePullRequest = (data) => apiClient.post("/api/reviews/analyze", data);
