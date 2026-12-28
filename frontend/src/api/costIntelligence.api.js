import apiClient from "./apiClient";

export const getCostOverview = () => {
  return apiClient.get("/api/platform/costs/overview");
};

export const getBudgetStatus = () => {
  return apiClient.get("/api/platform/costs/budgets");
};

export const getForecast = () => {
  return apiClient.get("/api/platform/costs/forecast");
};

export const getOptimizationRecommendations = () => {
  return apiClient.get("/api/platform/costs/optimizations");
};
