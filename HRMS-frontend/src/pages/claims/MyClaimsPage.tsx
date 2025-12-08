import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';
import { claimService } from '@/services/claim.service';
import { Claim, ClaimStatus } from '@/types/claim.types';
import { toast } from 'sonner';

const statusColors: Record<ClaimStatus, string> = {
  draft: 'bg-gray-100 text-gray-700',
  submitted: 'bg-blue-100 text-blue-700',
  approved: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
  paid: 'bg-emerald-100 text-emerald-700'
};

export default function MyClaimsPage() {
  const navigate = useNavigate();
  const [claims, setClaims] = useState<Claim[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<ClaimStatus | 'all'>('all');

  const loadClaims = async () => {
    try {
      setLoading(true);
      const res = await claimService.getClaims(status === 'all' ? undefined : { status });
      setClaims(res.data || []);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to load claims');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadClaims();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const handleSubmit = async (id: string) => {
    try {
      await claimService.submitClaim(id);
      toast.success('Claim submitted');
      loadClaims();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to submit claim');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this draft claim?')) return;
    try {
      await claimService.deleteClaim(id);
      toast.success('Claim deleted');
      loadClaims();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to delete claim');
    }
  };

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">My Claims</h1>
        <Button onClick={() => navigate(ROUTES.CLAIMS_NEW)}>New Claim</Button>
      </div>
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle>Claims</CardTitle>
          <div className="flex items-center gap-3">
            <Select value={status} onValueChange={(v) => setStatus(v as ClaimStatus | 'all')}>
              <SelectTrigger className="w-44">
                <SelectValue placeholder="Filter status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="submitted">Submitted</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={loadClaims} disabled={loading}>
              Refresh
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-gray-600">Loading...</p>
          ) : claims.length === 0 ? (
            <p className="text-sm text-gray-600">No claims found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-600">
                    <th className="py-2 pr-4">Claim #</th>
                    <th className="py-2 pr-4">Title</th>
                    <th className="py-2 pr-4">Category</th>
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
                      <td className="py-2 pr-4">{claim.title}</td>
                      <td className="py-2 pr-4 capitalize">{claim.category}</td>
                      <td className="py-2 pr-4">₹ {claim.amount}</td>
                      <td className="py-2 pr-4">{new Date(claim.claimDate).toLocaleDateString()}</td>
                      <td className="py-2 pr-4">
                        <Badge className={statusColors[claim.status]}>{claim.status}</Badge>
                      </td>
                      <td className="py-2 pr-4 text-right space-x-2">
                        {['draft', 'submitted'].includes(claim.status) ? (
                          <>
                            <Button size="sm" variant="outline" onClick={() => navigate(`/claims/${claim._id}`)}>
                              Edit
                            </Button>
                            {claim.status === 'draft' && (
                              <Button size="sm" onClick={() => handleSubmit(claim._id)}>
                                Submit
                              </Button>
                            )}
                            <Button size="sm" variant="destructive" onClick={() => handleDelete(claim._id)}>
                              Delete
                            </Button>
                          </>
                        ) : (
                          <Button size="sm" variant="outline" onClick={() => navigate(`/claims/${claim._id}`)}>
                            View
                          </Button>
                        )}
                      </td>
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

