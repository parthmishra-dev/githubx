import apiClient from './apiClient';

export const getNotifications = () => apiClient.get('/api/notifications');
export const markNotificationsAsRead = () => apiClient.patch('/api/notifications/read-all');
export const markNotificationAsRead = (id) => apiClient.patch(`/api/notifications/read/${id}`);
export const markNotificationAsUnread = (id) => apiClient.patch(`/api/notifications/unread/${id}`);
export const deleteNotification = (id) => apiClient.delete(`/api/notifications/${id}`);

