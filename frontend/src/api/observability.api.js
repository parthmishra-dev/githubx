import apiClient from "./apiClient";

export const getMetrics = (service = "global") => {
  return apiClient.get(`/api/platform/observability/metrics?service=${service}`);
};

export const getLogs = (filters = {}) => {
  let query = "";
  if (filters.service) query += `service=${filters.service}&`;
  if (filters.level) query += `level=${filters.level}`;
  return apiClient.get(`/api/platform/observability/logs?${query}`);
};

export const getAlerts = () => {
  return apiClient.get("/api/platform/observability/alerts");
};

export const getTraces = (service = "global") => {
  return apiClient.get(`/api/platform/observability/traces?service=${service}`);
};
