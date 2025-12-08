import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { ROUTES } from '@/constants/routes';
import { LEAVE_TYPES } from '@/constants/leaveTypes';
import { leaveService } from '@/services/leave.service';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { LeaveBalanceItem } from '@/types/leave.types';

export default function LeaveApplicationPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [leaveBalances, setLeaveBalances] = useState<LeaveBalanceItem[]>([]);
  const [formData, setFormData] = useState({
    leaveType: '',
    startDate: '',
    endDate: '',
    reason: ''
  });

  useEffect(() => {
    const fetchBalance = async () => {
      if (!user) return;
      try {
        const employeeId = (user as any).employee?._id || (user as any).employee || user.id;
        const response = await leaveService.getLeaveBalance(employeeId);
        if (response.success) {
          setLeaveBalances(response.data.leaveBalances);
        }
      } catch (error) {
        console.error('Failed to fetch leave balance:', error);
      }
    };
    fetchBalance();
  }, [user]);

  const getBackendLeaveType = (code: string) => {
    const map: Record<string, string> = {
      'CL': 'casual',
      'SL': 'sick',
      'EL': 'earned',
      'ML': 'maternity',
      'PL': 'paternity',
      'LWP': 'unpaid'
    };
    return map[code] || code.toLowerCase();
  };

  // Helper to check if a leave type should be shown based on balance
  const isLeaveTypeAvailable = (code: string) => {
    const backendType = getBackendLeaveType(code);
    // Always show Unpaid leave (LWP) even if not in balance array logic (though usually it is)
    if (backendType === 'unpaid') return true;

    const balanceItem = leaveBalances.find(b => b.leaveType === backendType);
    // If found and total > 0, it's available. If not found or total is 0, hide it.
    // This effectively hides Maternity for Males and Paternity for Females.
    return balanceItem && balanceItem.total > 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const employeeId = (user as any).employee?._id || (user as any).employee || user?.id;

      if (!employeeId) {
        toast.error('Employee record not found. Cannot apply for leave.');
        return;
      }

      await leaveService.applyLeave({
        leaveType: getBackendLeaveType(formData.leaveType),
        startDate: formData.startDate,
        endDate: formData.endDate,
        reason: formData.reason,
        employee: employeeId
      });

      toast.success('Leave application submitted successfully');
      navigate(ROUTES.MY_LEAVE);
    } catch (error: any) {
      console.error('Apply leave error:', error);
      toast.error(error.response?.data?.error || 'Failed to submit leave application');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="flex items-center gap-4">
        <Link to={ROUTES.MY_LEAVE}>
          <Button variant="ghost" size="icon">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Apply for Leave</h1>
          <p className="text-gray-500 mt-1">Submit a new leave application</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Leave Application Form</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="leaveType">Leave Type</Label>
              <Select
                value={formData.leaveType}
                onValueChange={(value) => setFormData({ ...formData, leaveType: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select leave type" />
                </SelectTrigger>
                <SelectContent>
                  {LEAVE_TYPES.map((type) => {
                    if (!isLeaveTypeAvailable(type.code)) return null;
                    return (
                      <SelectItem key={type.code} value={type.code}>
                        {type.name}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="startDate">Start Date</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endDate">End Date</Label>
                <Input
                  id="endDate"
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="reason">Reason</Label>
              <Textarea
                id="reason"
                placeholder="Please provide a reason for your leave..."
                className="h-32"
                value={formData.reason}
                onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                required
              />
            </div>

            <div className="flex justify-end gap-3">
              <Link to={ROUTES.MY_LEAVE}>
                <Button type="button" variant="outline">Cancel</Button>
              </Link>
              <Button type="submit" disabled={loading}>
                {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Submit Application
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}