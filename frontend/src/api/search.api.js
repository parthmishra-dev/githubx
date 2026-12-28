import apiClient from './apiClient';

export const globalSearch = (query) => apiClient.get(`/api/search/global?q=${query}`);
