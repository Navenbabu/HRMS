import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { leaveService } from '@/services/leave.service';
import { LeaveApplication } from '@/types/leave.types';
import { toast } from 'sonner';
import { format } from 'date-fns';

const statusClasses: Record<string, string> = {
  pending: 'bg-blue-100 text-blue-700',
  approved: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
  cancelled: 'bg-gray-100 text-gray-700'
};

export default function LeaveAdminPage() {
  const [leaves, setLeaves] = useState<LeaveApplication[]>([]);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string>('all');

  const loadLeaves = async () => {
    try {
      setLoading(true);
      const res = await leaveService.getLeavesAdmin(status === 'all' ? undefined : { status });
      if (res.success) {
        setLeaves(res.data.leaves || []);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to load leaves');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeaves();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Leave Administration</h1>
          <p className="text-gray-500 mt-1">View all leave records</p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={loadLeaves} disabled={loading}>Refresh</Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All leave applications</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-gray-600">Loading...</p>
          ) : leaves.length === 0 ? (
            <p className="text-sm text-gray-600">No leave records found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-600">
                    <th className="py-2 pr-4">Employee</th>
                    <th className="py-2 pr-4">Type</th>
                    <th className="py-2 pr-4">Dates</th>
                    <th className="py-2 pr-4">Days</th>
                    <th className="py-2 pr-4">Status</th>
                    <th className="py-2 pr-4">Applied</th>
                  </tr>
                </thead>
                <tbody>
                  {leaves.map((leave) => (
                    <tr key={leave._id} className="border-t">
                      <td className="py-2 pr-4">
                        {leave.employee
                          ? `${leave.employee.firstName} ${leave.employee.lastName} (${leave.employee.employeeId})`
                          : 'Unknown'}
                      </td>
                      <td className="py-2 pr-4 capitalize">{leave.leaveType}</td>
                      <td className="py-2 pr-4">
                        {format(new Date(leave.startDate), 'MMM dd, yyyy')} - {format(new Date(leave.endDate), 'MMM dd, yyyy')}
                      </td>
                      <td className="py-2 pr-4">{leave.days}</td>
                      <td className="py-2 pr-4">
                        <Badge className={statusClasses[leave.status] || ''}>{leave.status}</Badge>
                      </td>
                      <td className="py-2 pr-4">{format(new Date(leave.appliedDate), 'MMM dd, yyyy')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}