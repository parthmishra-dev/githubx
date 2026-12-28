import apiClient from "./apiClient";

export const getPullRequests     = (repositoryId) => apiClient.get(`/api/pull-requests/repository/${repositoryId}`);
export const getPullRequestById  = (id)            => apiClient.get(`/api/pull-requests/${id}`);
export const createPullRequest   = (data)          => apiClient.post("/api/pull-requests/create", data);
export const submitReview         = (id, decision, comment) => apiClient.post(`/api/pull-requests/review/${id}`, { decision, comment });
export const addPRComment        = (id, comment)   => apiClient.post(`/api/pull-requests/comment/${id}`, { comment });
export const mergePullRequest    = (id)            => apiClient.post(`/api/pull-requests/merge/${id}`);
export const closePullRequest    = (id)            => apiClient.patch(`/api/pull-requests/close/${id}`);
export const reopenPullRequest   = (id)            => apiClient.patch(`/api/pull-requests/reopen/${id}`);
export const getPullRequestDiff  = (id)            => apiClient.get(`/api/pull-requests/diff/${id}`);
