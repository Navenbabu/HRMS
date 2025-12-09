import api from '@/lib/api';
import { NotificationListResponse, NotificationStatusFilter } from '@/types/notification.types';

export const notificationService = {
  async getNotifications(params?: {
    status?: NotificationStatusFilter;
    type?: string;
    page?: number;
    limit?: number;
  }) {
    const response = await api.get('/notifications', {
      params
    });
    return response.data as { success: boolean; data: NotificationListResponse };
  },

  async getUnreadCount() {
    const response = await api.get('/notifications/unread-count');
    return response.data as { success: boolean; data: { unreadCount: number } };
  },

  async markRead(id: string) {
    const response = await api.post(`/notifications/${id}/read`);
    return response.data;
  },

  async markAllRead() {
    const response = await api.post('/notifications/mark-all-read');
    return response.data;
  }
};

export default notificationService;


