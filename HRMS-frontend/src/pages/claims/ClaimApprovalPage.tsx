import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { claimService } from '@/services/claim.service';
import { Claim } from '@/types/claim.types';
import { toast } from 'sonner';
import ClaimDetailsModal from '@/components/claims/ClaimDetailsModal';

export default function ClaimApprovalPage() {
  const [claims, setClaims] = useState<Claim[]>([]);
  const [loading, setLoading] = useState(true);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [selectedClaim, setSelectedClaim] = useState<Claim | null>(null);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);

  const loadClaims = async () => {
    try {
      setLoading(true);
      const res = await claimService.getClaimsApprovals({ status: 'submitted' });
      setClaims(res.data || []);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to load claims');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadClaims();
  }, []);

  const handleApprove = async (id: string) => {
    try {
      await claimService.approveClaim(id);
      toast.success('Claim approved');
      loadClaims();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to approve claim');
    }
  };

  const handleReject = async (id: string) => {
    setRejectId(id);
    setRejectReason('');
    setRejectModalOpen(true);
  };

  const confirmReject = async () => {
    if (!rejectId) return;
    try {
      await claimService.rejectClaim(rejectId, rejectReason || undefined);
      toast.success('Claim rejected');
      setRejectModalOpen(false);
      setRejectId(null);
      setRejectReason('');
      loadClaims();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to reject claim');
    }
  };

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Claim Approvals</h1>
        <Button variant="outline" onClick={loadClaims} disabled={loading}>Refresh</Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Pending claims</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-gray-600">Loading...</p>
          ) : claims.length === 0 ? (
            <p className="text-sm text-gray-600">No pending claims.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-600">
                    <th className="py-2 pr-4">Claim #</th>
                    <th className="py-2 pr-4">Employee</th>
                    <th className="py-2 pr-4">Title</th>
                    <th className="py-2 pr-4">Amount</th>
                    <th className="py-2 pr-4">Date</th>
                    <th className="py-2 pr-4">Status</th>
                    <th className="py-2 pr-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {claims.map((claim) => (
                    <tr key={claim._id} className="border-t">
                      <td className="py-2 pr-4">{claim.claimNumber}</td>
                      <td className="py-2 pr-4">
                        {typeof claim.employee === 'string'
                          ? claim.employee
                          : `${claim.employee.firstName} ${claim.employee.lastName} (${claim.employee.employeeId})`}
                      </td>
                      <td className="py-2 pr-4">{claim.title}</td>
                      <td className="py-2 pr-4">₹ {claim.amount}</td>
                      <td className="py-2 pr-4">{new Date(claim.claimDate).toLocaleDateString()}</td>
                      <td className="px-4 py-3 text-sm">
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelectedClaim(claim);
                              setDetailsModalOpen(true);
                            }}
                          >
                            View
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => handleApprove(claim._id)}
                            disabled={loading}
                            className="bg-green-600 hover:bg-green-700 text-white"
                          >
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleReject(claim._id)}
                            disabled={loading}
                          >
                            Reject
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={rejectModalOpen} onOpenChange={setRejectModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject claim</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <label className="text-sm font-medium">Rejection reason</label>
            <Input
              placeholder="Optional reason"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectModalOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={confirmReject}>Reject</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ClaimDetailsModal
        claim={selectedClaim}
        isOpen={detailsModalOpen}
        onClose={() => {
          setDetailsModalOpen(false);
          setSelectedClaim(null);
        }}
      />
    </div>
  );
}

