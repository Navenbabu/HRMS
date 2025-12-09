import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { claimService } from '@/services/claim.service';
import { Claim, ClaimStatus } from '@/types/claim.types';
import { toast } from 'sonner';

export default function ClaimAdminPage() {
  const [claims, setClaims] = useState<Claim[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<ClaimStatus | 'all'>('all');
  const [paymentRefs, setPaymentRefs] = useState<Record<string, string>>({});

  const loadClaims = async () => {
    try {
      setLoading(true);
      const res = await claimService.getClaimsAdmin(status === 'all' ? undefined : { status });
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

  const handleMarkPaid = async (id: string) => {
    try {
      await claimService.markAsPaid(id, paymentRefs[id] || undefined);
      toast.success('Marked as paid');
      loadClaims();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to mark as paid');
    }
  };

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Claim Administration</h1>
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
          <Button variant="outline" onClick={loadClaims} disabled={loading}>Refresh</Button>
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>All claims</CardTitle>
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
                    <th className="py-2 pr-4">Employee</th>
                    <th className="py-2 pr-4">Title</th>
                    <th className="py-2 pr-4">Amount</th>
                    <th className="py-2 pr-4">Status</th>
                    <th className="py-2 pr-4">Payment Ref</th>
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
                      <td className="py-2 pr-4">
                        <Badge>{claim.status}</Badge>
                      </td>
                      <td className="py-2 pr-4">{claim.paymentReference || '-'}</td>
                      <td className="py-2 pr-4 text-right space-x-2">
                        {claim.status === 'approved' && (
                          <>
                            <Input
                              placeholder="Payment ref"
                              value={paymentRefs[claim._id] || ''}
                              onChange={(e) => setPaymentRefs((prev) => ({ ...prev, [claim._id]: e.target.value }))}
                              className="inline-block w-40 mr-2"
                            />
                            <Button size="sm" onClick={() => handleMarkPaid(claim._id)}>
                              Mark Paid
                            </Button>
                          </>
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

