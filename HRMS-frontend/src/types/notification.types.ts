export type NotificationType = 'CLAIM' | 'LEAVE' | 'ATTENDANCE' | 'PAYROLL' | 'SYSTEM';

export type NotificationEntityType = 'CLAIM' | 'LEAVE' | 'ATTENDANCE' | 'PAYROLL' | 'PERFORMANCE_GOAL' | 'NONE';

export type NotificationStatusFilter = 'unread' | 'all';

export interface Notification {
  _id: string;
  user: string;
  type: NotificationType;
  title: string;
  message: string;
  entityType: NotificationEntityType;
  entityId?: string | null;
  isRead: boolean;
  readAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationListResponse {
  items: Notification[];
  pagination: {
    page: number;
    limit: number;
    total: number;
  };
}


