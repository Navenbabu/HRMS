import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Clock, CheckCircle2, XCircle, Ban } from 'lucide-react';
import { ROUTES } from '@/constants/routes';
import { leaveService } from '@/services/leave.service';
import { LeaveBalanceItem, LeaveApplication } from '@/types/leave.types';
import { useAuth } from '@/contexts/AuthContext';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

export default function MyLeavePage() {
  const { user } = useAuth();
  const [balance, setBalance] = useState<LeaveBalanceItem[]>([]);
  const [history, setHistory] = useState<LeaveApplication[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    if (!user) return;

    try {
      setLoading(true);
      const employeeId = (user as any).employee?._id || (user as any).employee || user.id;

      const [balanceRes, historyRes] = await Promise.all([
        leaveService.getLeaveBalance(employeeId),
        leaveService.getLeaves({ employeeId: employeeId })
      ]);

      if (balanceRes.success) {
        setBalance(balanceRes.data.leaveBalances);
      }
      if (historyRes.success) {
        setHistory(historyRes.data.leaves);
      }
    } catch (error) {
      console.error('Failed to fetch leave data:', error);
      toast.error('Failed to load leave data');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleCancel = async (leaveId: string) => {
    if (!confirm('Are you sure you want to cancel this leave application?')) return;

    try {
      await leaveService.cancelLeave(leaveId);
      toast.success('Leave cancelled successfully');
      fetchData(); // Refresh data
    } catch (error: any) {
      console.error('Cancel leave error:', error);
      toast.error(error.response?.data?.error || 'Failed to cancel leave');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return <Badge className="bg-green-500"><CheckCircle2 className="w-3 h-3 mr-1" /> Approved</Badge>;
      case 'rejected':
        return <Badge variant="destructive"><XCircle className="w-3 h-3 mr-1" /> Rejected</Badge>;
      case 'pending':
        return <Badge variant="secondary"><Clock className="w-3 h-3 mr-1" /> Pending</Badge>;
      case 'cancelled':
        return <Badge variant="outline" className="text-gray-500"><Ban className="w-3 h-3 mr-1" /> Cancelled</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Leave</h1>
          <p className="text-gray-500 mt-1">View your leave balance and history</p>
        </div>
        <Link to={ROUTES.LEAVE_APPLY}>
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Apply Leave
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {balance.map((item) => (
          <Card key={item.leaveType}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium uppercase text-muted-foreground">{item.leaveType}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-600">{item.remaining}</div>
              <div className="text-xs text-gray-500 mt-1 flex justify-between">
                <span>Used: {item.used}</span>
                <span>Total: {item.total}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Leave Applications</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-4">Loading...</div>
          ) : history.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <p>No leave applications found</p>
              <Link to={ROUTES.LEAVE_APPLY}>
                <Button variant="link" className="mt-2">Apply for Leave</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {history.map((leave) => (
                <div key={leave._id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                  <div className="flex-1">
                    <div className="font-semibold capitalize">{leave.leaveType} Leave</div>
                    <div className="text-sm text-gray-500">
                      {format(new Date(leave.startDate), 'MMM dd, yyyy')} - {format(new Date(leave.endDate), 'MMM dd, yyyy')} ({leave.days} days)
                    </div>
                    <div className="text-sm text-gray-500 mt-1">Reason: {leave.reason}</div>
                    {leave.status !== 'pending' && leave.status !== 'cancelled' && (
                      <div className="text-xs text-gray-500 mt-1">
                        <span className="capitalize">{leave.status}</span> by: <span className="font-medium">{leave.approvedBy?.username || 'System'}</span>
                        {leave.remarks && <span className="ml-2 text-gray-600">• Remarks: {leave.remarks}</span>}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    {getStatusBadge(leave.status)}
                    <span className="text-xs text-gray-400">Applied: {format(new Date(leave.appliedDate), 'MMM dd')}</span>

                    {(leave.status === 'pending' || leave.status === 'approved') && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-500 hover:text-red-600 hover:bg-red-50 h-8 px-2 text-xs"
                        onClick={() => handleCancel(leave._id)}
                      >
                        Cancel
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}