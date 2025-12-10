import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CheckCircle2, XCircle, Search, Clock, History, Eye } from 'lucide-react';
import { leaveService } from '@/services/leave.service';
import { LeaveApplication } from '@/types/leave.types';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import LeaveDetailsModal from '@/components/leaves/LeaveDetailsModal';

export default function LeaveApprovalPage() {
  const [leaves, setLeaves] = useState<LeaveApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [targetId, setTargetId] = useState<string | null>(null);
  const [targetStatus, setTargetStatus] = useState<'approved' | 'rejected'>('approved');
  const [remarks, setRemarks] = useState('');
  const [selectedLeave, setSelectedLeave] = useState<LeaveApplication | null>(null);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);

  const fetchLeaves = async () => {
    try {
      setLoading(true);
      // Fetch approvals scoped to manager/admin
      const response = await leaveService.getLeavesApprovals({ status: 'pending' });
      if (response.success) {
        setLeaves(response.data.leaves);
      }
    } catch (error) {
      console.error('Fetch approvals error:', error);
      toast.error('Failed to fetch leave requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaves();
  }, []);

  const openStatusModal = (id: string, status: 'approved' | 'rejected') => {
    setTargetId(id);
    setTargetStatus(status);
    setRemarks('');
    setModalOpen(true);
  };

  const handleStatusUpdate = async () => {
    if (!targetId) return;
    const status = targetStatus;
    try {
      await leaveService.updateLeaveStatus(targetId, status, remarks || undefined);
      toast.success(`Leave ${status} successfully`);
      setModalOpen(false);
      setTargetId(null);
      setRemarks('');
      fetchLeaves(); // Refresh list
    } catch (error: any) {
      console.error('Update status error:', error);
      toast.error(error.response?.data?.error || `Failed to ${status} leave`);
    }
  };

  const filteredLeaves = leaves.filter(leave =>
    leave.employee.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    leave.employee.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    leave.employee.employeeId.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const pendingLeaves = filteredLeaves.filter(l => l.status === 'pending');
  // Consider approved and rejected as history. Cancelled ones might also appear here or be hidden.
  const historyLeaves = filteredLeaves.filter(l => l.status !== 'pending' && l.status !== 'cancelled');

  const LeaveCard = ({ leave, isHistory = false }: { leave: LeaveApplication, isHistory?: boolean }) => (
    <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 bg-white">
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-lg">{leave.employee.firstName} {leave.employee.lastName}</span>
          <Badge variant="outline">{leave.employee.employeeId}</Badge>
          <Badge variant="secondary" className="capitalize">{leave.leaveType}</Badge>
        </div>
        <div className="text-sm text-gray-500 mt-1">
          {format(new Date(leave.startDate), 'MMM dd, yyyy')} - {format(new Date(leave.endDate), 'MMM dd, yyyy')}
          <span className="font-medium ml-2">({leave.days} days)</span>
        </div>
        <div className="text-sm text-gray-600 mt-2 bg-gray-50 p-2 rounded">
          Reason: {leave.reason}
        </div>
        <div className="text-xs text-gray-400 mt-2 flex gap-4">
          <span>Applied: {format(new Date(leave.appliedDate), 'MMM dd, yyyy')}</span>
          {isHistory && (
            <span>
              Processed by: <span className="font-medium text-gray-600">{leave.approvedBy?.username || 'System'}</span> on {leave.approvedDate ? format(new Date(leave.approvedDate), 'MMM dd') : '-'}
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3 ml-4">
        <Button
          size="sm"
          variant="ghost"
          onClick={() => {
            setSelectedLeave(leave);
            setDetailsModalOpen(true);
          }}
        >
          <Eye className="w-4 h-4 mr-2" />
          View
        </Button>
        {!isHistory ? (
          <>
            <Button
              size="sm"
              variant="outline"
              className="text-red-500 hover:text-red-600 hover:bg-red-50 border-red-200"
              onClick={() => openStatusModal(leave._id, 'rejected')}
            >
              <XCircle className="w-4 h-4 mr-2" />
              Reject
            </Button>
            <Button
              size="sm"
              className="bg-green-600 hover:bg-green-700 text-white"
              onClick={() => openStatusModal(leave._id, 'approved')}
            >
              <CheckCircle2 className="w-4 h-4 mr-2" />
              Approve
            </Button>
          </>
        ) : (
          <Badge className={leave.status === 'approved' ? 'bg-green-500' : 'bg-red-500'}>
            {leave.status === 'approved' ? <CheckCircle2 className="w-3 h-3 mr-1" /> : <XCircle className="w-3 h-3 mr-1" />}
            {leave.status}
          </Badge>
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Leave Approvals</h1>
          <p className="text-gray-500 mt-1">Manage leave requests from your team</p>
        </div>
        <div className="relative w-64">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search employee..."
            className="pl-8"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <Tabs defaultValue="pending" className="w-full">
        <TabsList>
          <TabsTrigger value="pending" className="flex items-center gap-2">
            <Clock className="w-4 h-4" />
            Pending Requests
            {pendingLeaves.length > 0 && <Badge variant="secondary" className="ml-1 h-5 px-1.5">{pendingLeaves.length}</Badge>}
          </TabsTrigger>
          <TabsTrigger value="history" className="flex items-center gap-2">
            <History className="w-4 h-4" />
            Approval History
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="mt-4">
          <Card>
            <CardContent className="pt-6">
              {loading ? (
                <div className="text-center py-4">Loading...</div>
              ) : pendingLeaves.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <p>No pending leave requests</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {pendingLeaves.map(leave => <LeaveCard key={leave._id} leave={leave} />)}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history" className="mt-4">
          <Card>
            <CardContent className="pt-6">
              {loading ? (
                <div className="text-center py-4">Loading...</div>
              ) : historyLeaves.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <p>No approval history found</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {historyLeaves.map(leave => <LeaveCard key={leave._id} leave={leave} isHistory />)}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{targetStatus === 'approved' ? 'Approve leave' : 'Reject leave'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <label className="text-sm font-medium">Remarks (optional)</label>
            <Textarea
              placeholder="Add remarks for this decision"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              rows={3}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button
              variant={targetStatus === 'approved' ? 'default' : 'destructive'}
              onClick={handleStatusUpdate}
            >
              {targetStatus === 'approved' ? 'Approve' : 'Reject'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <LeaveDetailsModal
        leave={selectedLeave}
        isOpen={detailsModalOpen}
        onClose={() => {
          setDetailsModalOpen(false);
          setSelectedLeave(null);
        }}
      />
    </div>
  );
}