import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Claim } from '@/types/claim.types';
import { X } from 'lucide-react';

const API_HOST = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');

const statusColors: Record<string, string> = {
    draft: 'bg-gray-100 text-gray-800',
    submitted: 'bg-blue-100 text-blue-800',
    approved: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
    paid: 'bg-purple-100 text-purple-800'
};

interface ClaimDetailsModalProps {
    claim: Claim | null;
    isOpen: boolean;
    onClose: () => void;
}

export default function ClaimDetailsModal({ claim, isOpen, onClose }: ClaimDetailsModalProps) {
    if (!claim) return null;

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <div className="flex items-center justify-between">
                        <DialogTitle>Claim Details</DialogTitle>
                    </div>
                </DialogHeader>

                <div className="space-y-6">
                    {/* Status and Claim Number */}
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500">Claim Number</p>
                            <p className="text-lg font-semibold">{claim.claimNumber}</p>
                        </div>
                        <Badge className={statusColors[claim.status] || 'bg-gray-100'}>
                            {claim.status.toUpperCase()}
                        </Badge>
                    </div>

                    {/* Employee Information */}
                    <div className="border-t pt-4">
                        <h3 className="font-semibold mb-3">Employee Information</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-sm text-gray-500">Name</p>
                                <p className="font-medium">
                                    {typeof claim.employee === 'string'
                                        ? claim.employee
                                        : `${claim.employee?.firstName} ${claim.employee?.lastName}`}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Employee ID</p>
                                <p className="font-medium">
                                    {typeof claim.employee === 'string' ? '-' : claim.employee?.employeeId}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Claim Details */}
                    <div className="border-t pt-4">
                        <h3 className="font-semibold mb-3">Claim Information</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-sm text-gray-500">Category</p>
                                <p className="font-medium">{claim.category}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Amount</p>
                                <p className="font-medium text-lg">
                                    {claim.currency} {claim.amount.toLocaleString()}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Claim Date</p>
                                <p className="font-medium">{new Date(claim.claimDate).toLocaleDateString()}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Submitted Date</p>
                                <p className="font-medium">
                                    {claim.submittedDate ? new Date(claim.submittedDate).toLocaleDateString() : '-'}
                                </p>
                            </div>
                        </div>

                        <div className="mt-4">
                            <p className="text-sm text-gray-500">Title</p>
                            <p className="font-medium">{claim.title}</p>
                        </div>

                        {claim.description && (
                            <div className="mt-4">
                                <p className="text-sm text-gray-500">Description</p>
                                <p className="text-gray-700">{claim.description}</p>
                            </div>
                        )}

                        {claim.remarks && (
                            <div className="mt-4">
                                <p className="text-sm text-gray-500">Remarks</p>
                                <p className="text-gray-700">{claim.remarks}</p>
                            </div>
                        )}
                    </div>

                    {/* Receipts */}
                    {claim.receipts && claim.receipts.length > 0 && (
                        <div className="border-t pt-4">
                            <h3 className="font-semibold mb-3">Receipts</h3>
                            <ul className="space-y-2">
                                {claim.receipts.map((receipt, idx) => (
                                    <li key={idx} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                                        <span className="text-sm">{receipt.fileName}</span>
                                        <a
                                            href={`${API_HOST}${receipt.fileUrl}`}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="text-blue-600 hover:underline text-sm"
                                        >
                                            Download
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {/* Approval Information */}
                    {(claim.status === 'approved' || claim.status === 'rejected' || claim.status === 'paid') && (
                        <div className="border-t pt-4">
                            <h3 className="font-semibold mb-3">Approval Information</h3>
                            <div className="grid grid-cols-2 gap-4">
                                {claim.approvedBy && (
                                    <>
                                        <div>
                                            <p className="text-sm text-gray-500">Approved By</p>
                                            <p className="font-medium">
                                                {typeof claim.approvedBy === 'string'
                                                    ? claim.approvedBy
                                                    : claim.approvedBy.username}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-500">Approved Date</p>
                                            <p className="font-medium">
                                                {claim.approvedDate ? new Date(claim.approvedDate).toLocaleDateString() : '-'}
                                            </p>
                                        </div>
                                    </>
                                )}
                                {claim.rejectedBy && (
                                    <>
                                        <div>
                                            <p className="text-sm text-gray-500">Rejected By</p>
                                            <p className="font-medium">
                                                {typeof claim.rejectedBy === 'string'
                                                    ? claim.rejectedBy
                                                    : claim.rejectedBy.username}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-500">Rejected Date</p>
                                            <p className="font-medium">
                                                {claim.rejectedDate ? new Date(claim.rejectedDate).toLocaleDateString() : '-'}
                                            </p>
                                        </div>
                                    </>
                                )}
                            </div>
                            {claim.rejectionReason && (
                                <div className="mt-4 bg-red-50 border border-red-200 rounded p-3">
                                    <p className="text-sm font-medium text-red-800">Rejection Reason</p>
                                    <p className="text-sm text-red-700 mt-1">{claim.rejectionReason}</p>
                                </div>
                            )}
                            {claim.status === 'paid' && claim.paidDate && (
                                <div className="mt-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <p className="text-sm text-gray-500">Paid Date</p>
                                            <p className="font-medium">{new Date(claim.paidDate).toLocaleDateString()}</p>
                                        </div>
                                        {claim.paymentReference && (
                                            <div>
                                                <p className="text-sm text-gray-500">Payment Reference</p>
                                                <p className="font-medium">{claim.paymentReference}</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
