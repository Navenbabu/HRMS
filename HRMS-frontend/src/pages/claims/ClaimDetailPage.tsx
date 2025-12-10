import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { claimService } from '@/services/claim.service';
import { Claim } from '@/types/claim.types';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

const API_HOST = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');

const statusColors: Record<string, string> = {
    draft: 'bg-gray-100 text-gray-800',
    submitted: 'bg-blue-100 text-blue-800',
    approved: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
    paid: 'bg-purple-100 text-purple-800'
};

export default function ClaimDetailPage() {
    const navigate = useNavigate();
    const { id } = useParams();
    const { user, hasRole } = useAuth();
    const [claim, setClaim] = useState<Claim | null>(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [rejectionReason, setRejectionReason] = useState('');
    const [showRejectModal, setShowRejectModal] = useState(false);

    const isAdmin = hasRole(['admin', 'hr_admin', 'manager']);

    useEffect(() => {
        const fetchClaim = async () => {
            if (!id) return;
            try {
                setLoading(true);
                const res = await claimService.getClaimById(id);
                setClaim(res.data);
            } catch (error: any) {
                toast.error(error.response?.data?.error || 'Failed to load claim');
                navigate('/claims/my-claims');
            } finally {
                setLoading(false);
            }
        };
        fetchClaim();
    }, [id, navigate]);

    const handleApprove = async () => {
        if (!claim) return;
        try {
            setActionLoading(true);
            await claimService.approveClaim(claim._id);
            toast.success('Claim approved successfully');
            navigate('/claims/approvals');
        } catch (error: any) {
            toast.error(error.response?.data?.error || 'Failed to approve claim');
        } finally {
            setActionLoading(false);
        }
    };

    const handleReject = async () => {
        if (!claim || !rejectionReason.trim()) {
            toast.error('Please provide a rejection reason');
            return;
        }
        try {
            setActionLoading(true);
            await claimService.rejectClaim(claim._id, rejectionReason);
            toast.success('Claim rejected');
            setShowRejectModal(false);
            navigate('/claims/approvals');
        } catch (error: any) {
            toast.error(error.response?.data?.error || 'Failed to reject claim');
        } finally {
            setActionLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="p-6">
                <p className="text-gray-600">Loading claim details...</p>
            </div>
        );
    }

    if (!claim) {
        return (
            <div className="p-6">
                <p className="text-gray-600">Claim not found</p>
            </div>
        );
    }

    const canApprove = isAdmin && claim.status === 'submitted';

    return (
        <div className="p-6 space-y-4">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-semibold">Claim Details</h1>
                <div className="space-x-2">
                    <Button variant="outline" onClick={() => navigate(-1)}>
                        Back
                    </Button>
                    {canApprove && (
                        <>
                            <Button
                                onClick={handleApprove}
                                disabled={actionLoading}
                                className="bg-green-600 hover:bg-green-700 text-white"
                            >
                                Approve
                            </Button>
                            <Button
                                onClick={() => setShowRejectModal(true)}
                                disabled={actionLoading}
                                variant="destructive"
                            >
                                Reject
                            </Button>
                        </>
                    )}
                </div>
            </div>

            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle>Claim Information</CardTitle>
                        <Badge className={statusColors[claim.status] || 'bg-gray-100'}>
                            {claim.status.toUpperCase()}
                        </Badge>
                    </div>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <p className="text-sm font-medium text-gray-500">Claim Number</p>
                            <p className="text-base">{claim.claimNumber}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-500">Category</p>
                            <p className="text-base">{claim.category}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-500">Amount</p>
                            <p className="text-base font-semibold">
                                {claim.currency} {claim.amount.toLocaleString()}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-500">Claim Date</p>
                            <p className="text-base">{new Date(claim.claimDate).toLocaleDateString()}</p>
                        </div>
                    </div>

                    <div>
                        <p className="text-sm font-medium text-gray-500">Title</p>
                        <p className="text-base">{claim.title}</p>
                    </div>

                    {claim.description && (
                        <div>
                            <p className="text-sm font-medium text-gray-500">Description</p>
                            <p className="text-base">{claim.description}</p>
                        </div>
                    )}

                    {claim.remarks && (
                        <div>
                            <p className="text-sm font-medium text-gray-500">Remarks</p>
                            <p className="text-base">{claim.remarks}</p>
                        </div>
                    )}

                    {claim.receipts && claim.receipts.length > 0 && (
                        <div>
                            <p className="text-sm font-medium text-gray-500 mb-2">Receipts</p>
                            <ul className="space-y-1">
                                {claim.receipts.map((receipt, idx) => (
                                    <li key={idx}>
                                        <a
                                            href={`${API_HOST}${receipt.fileUrl}`}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="text-blue-600 hover:underline text-sm"
                                        >
                                            {receipt.fileName}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {claim.rejectionReason && (
                        <div className="bg-red-50 border border-red-200 rounded p-3">
                            <p className="text-sm font-medium text-red-800">Rejection Reason</p>
                            <p className="text-sm text-red-700 mt-1">{claim.rejectionReason}</p>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Reject Modal */}
            {showRejectModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
                    <div className="bg-white rounded-lg p-6 w-full max-w-md">
                        <h3 className="text-lg font-semibold mb-4">Reject Claim</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Rejection Reason
                                </label>
                                <Textarea
                                    value={rejectionReason}
                                    onChange={(e) => setRejectionReason(e.target.value)}
                                    rows={4}
                                    placeholder="Enter reason for rejection..."
                                />
                            </div>
                            <div className="flex justify-end space-x-2">
                                <Button
                                    variant="outline"
                                    onClick={() => {
                                        setShowRejectModal(false);
                                        setRejectionReason('');
                                    }}
                                    disabled={actionLoading}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    variant="destructive"
                                    onClick={handleReject}
                                    disabled={actionLoading || !rejectionReason.trim()}
                                >
                                    {actionLoading ? 'Rejecting...' : 'Reject Claim'}
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
