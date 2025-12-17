import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import notificationService from '@/services/notification.service';
import { Notification, NotificationStatusFilter } from '@/types/notification.types';
import { ROUTES } from '@/constants/routes';
import { toast } from 'sonner';

const typeLabels: Record<string, string> = {
  CLAIM: 'Claim',
  LEAVE: 'Leave',
  ATTENDANCE: 'Attendance',
  PAYROLL: 'Payroll',
  SYSTEM: 'System'
};

export default function NotificationCenterPage() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [status, setStatus] = useState<NotificationStatusFilter>('unread');
  const [type, setType] = useState<string>('all');
  const [loading, setLoading] = useState(false);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const res = await notificationService.getNotifications({
        status,
        type: type === 'all' ? undefined : type,
        page: 1,
        limit: 50
      });
      setNotifications(res.data.items || []);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, type]);

  const handleClickNotification = async (notification: Notification) => {
    try {
      if (!notification.isRead) {
        await notificationService.markRead(notification._id);
        setNotifications((prev) =>
          prev.map((n) => (n._id === notification._id ? { ...n, isRead: true, readAt: new Date().toISOString() } : n))
        );
      }

      // Get user role from localStorage
      const userStr = localStorage.getItem('hrms_user');
      const user = userStr ? JSON.parse(userStr) : null;
      const userRole = user?.role || 'employee';

      if (notification.entityType === 'CLAIM' && notification.entityId) {
        // Role-based navigation for claims
        if (userRole === 'admin' || userRole === 'hr_admin' || userRole === 'manager') {
          // Admin/Manager: Navigate to detail view page
          navigate(`/claims/detail/${notification.entityId}`);
        } else {
          // Employee: Navigate to My Claims
          navigate(ROUTES.CLAIMS_MY);
        }
      } else if (notification.entityType === 'LEAVE' && notification.entityId) {
        // Role-based navigation for leaves
        if (userRole === 'admin' || userRole === 'hr_admin' || userRole === 'manager') {
          // Admin/Manager: Navigate to leave approvals page
          navigate(ROUTES.LEAVE_APPROVAL);
        } else {
          // Employee: Navigate to their leave page
          navigate(ROUTES.MY_LEAVE);
        }
      } else if (notification.entityType === 'PERFORMANCE_GOAL' && notification.entityId) {
        // Navigate to specific goal detail page
        navigate(`/performance/goals/${notification.entityId}`);
      } else if (notification.entityType === 'PAYROLL') {
        navigate(ROUTES.MY_PAYSLIPS);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to update notification');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true, readAt: n.readAt || new Date().toISOString() })));
      toast.success('All notifications marked as read');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to mark all as read');
    }
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleString();
  };

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Notifications</h1>
        <div className="flex items-center gap-3">
          <Select value={status} onValueChange={(v) => setStatus(v as NotificationStatusFilter)}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="unread">Unread</SelectItem>
              <SelectItem value="all">All</SelectItem>
            </SelectContent>
          </Select>
          <Select value={type} onValueChange={setType}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All types</SelectItem>
              <SelectItem value="CLAIM">Claims</SelectItem>
              <SelectItem value="LEAVE">Leaves</SelectItem>
              <SelectItem value="PAYROLL">Payroll</SelectItem>
              <SelectItem value="SYSTEM">System</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={loadNotifications} disabled={loading}>
            Refresh
          </Button>
          <Button variant="secondary" onClick={handleMarkAllRead} disabled={loading || notifications.length === 0}>
            Mark all read
          </Button>
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Recent notifications</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-gray-600">Loading...</p>
          ) : notifications.length === 0 ? (
            <p className="text-sm text-gray-600">No notifications to show.</p>
          ) : (
            <div className="divide-y">
              {notifications.map((n) => (
                <button
                  key={n._id}
                  type="button"
                  onClick={() => handleClickNotification(n)}
                  className={`w-full text-left py-3 px-2 flex items-start justify-between hover:bg-gray-50 ${!n.isRead ? 'bg-blue-50/60' : ''
                    }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{n.title}</span>
                      <Badge variant="outline">{typeLabels[n.type] || n.type}</Badge>
                      {!n.isRead && <Badge>New</Badge>}
                    </div>
                    <p className="text-sm text-gray-700 mt-1">{n.message}</p>
                    <p className="text-xs text-gray-500 mt-1">{formatDate(n.createdAt)}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}


