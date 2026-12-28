import apiClient from './apiClient';

export const login = (data) => apiClient.post('/api/auth/login', data);
export const signup = (data) => apiClient.post('/api/auth/register', data);
export const getMe = () => apiClient.get('/api/auth/me');
export const getProfile = (id) => apiClient.get(`/api/users/userProfile/${id}`);
export const updateProfile = (id, data) => apiClient.put(`/api/users/updateProfile/${id}`, data);
export const followUser = (currentUserId, targetId) => apiClient.post(`/api/users/follow/${targetId}`, { currentUserId });
export const getSocialStats = (id) => apiClient.get(`/api/users/social/${id}`);
export const searchUsers = (query) => apiClient.get(`/api/users/allUsers?q=${query}`);
export const getHeatmapData = (userId) => apiClient.get(`/api/activity/heatmap/${userId}?t=${Date.now()}`);
