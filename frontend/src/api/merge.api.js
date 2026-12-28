import apiClient from "./apiClient";

export const mergeBranches = (data) => apiClient.post("/api/merge/execute", data);
