import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';

interface Leave {
    _id: string;
    employee: any;
    leaveType: string;
    startDate: string;
    endDate: string;
    days: number;
    reason: string;
    status: string;
    appliedDate: string;
    approvedBy?: any;
    approvedDate?: string;
    remarks?: string;
}

const statusColors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    approved: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
    cancelled: 'bg-gray-100 text-gray-800'
};

interface LeaveDetailsModalProps {
    leave: Leave | null;
    isOpen: boolean;
    onClose: () => void;
}

export default function LeaveDetailsModal({ leave, isOpen, onClose }: LeaveDetailsModalProps) {
    if (!leave) return null;

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <div className="flex items-center justify-between">
                        <DialogTitle>Leave Request Details</DialogTitle>
                    </div>
                </DialogHeader>

                <div className="space-y-6">
                    {/* Status */}
                    <div className="flex items-center justify-between">
                        <h3 className="text-lg font-semibold">Leave Information</h3>
                        <Badge className={statusColors[leave.status] || 'bg-gray-100'}>
                            {leave.status.toUpperCase()}
                        </Badge>
                    </div>

                    {/* Employee Information */}
                    <div className="border-t pt-4">
                        <h3 className="font-semibold mb-3">Employee Information</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-sm text-gray-500">Name</p>
                                <p className="font-medium">
                                    {typeof leave.employee === 'string'
                                        ? leave.employee
                                        : `${leave.employee?.firstName} ${leave.employee?.lastName}`}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Employee ID</p>
                                <p className="font-medium">
                                    {typeof leave.employee === 'string' ? '-' : leave.employee?.employeeId}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Leave Details */}
                    <div className="border-t pt-4">
                        <h3 className="font-semibold mb-3">Leave Details</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-sm text-gray-500">Leave Type</p>
                                <p className="font-medium capitalize">{leave.leaveType}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Duration</p>
                                <p className="font-medium">{leave.days} day(s)</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Start Date</p>
                                <p className="font-medium">{new Date(leave.startDate).toLocaleDateString()}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">End Date</p>
                                <p className="font-medium">{new Date(leave.endDate).toLocaleDateString()}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Applied Date</p>
                                <p className="font-medium">{new Date(leave.appliedDate).toLocaleDateString()}</p>
                            </div>
                        </div>

                        {leave.reason && (
                            <div className="mt-4">
                                <p className="text-sm text-gray-500">Reason</p>
                                <p className="text-gray-700 bg-gray-50 p-3 rounded">{leave.reason}</p>
                            </div>
                        )}
                    </div>

                    {/* Approval Information */}
                    {(leave.status === 'approved' || leave.status === 'rejected') && (
                        <div className="border-t pt-4">
                            <h3 className="font-semibold mb-3">Approval Information</h3>
                            <div className="grid grid-cols-2 gap-4">
                                {leave.approvedBy && (
                                    <>
                                        <div>
                                            <p className="text-sm text-gray-500">
                                                {leave.status === 'approved' ? 'Approved By' : 'Rejected By'}
                                            </p>
                                            <p className="font-medium">
                                                {typeof leave.approvedBy === 'string'
                                                    ? leave.approvedBy
                                                    : leave.approvedBy.username}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-500">
                                                {leave.status === 'approved' ? 'Approved Date' : 'Rejected Date'}
                                            </p>
                                            <p className="font-medium">
                                                {leave.approvedDate ? new Date(leave.approvedDate).toLocaleDateString() : '-'}
                                            </p>
                                        </div>
                                    </>
                                )}
                            </div>
                            {leave.remarks && (
                                <div className="mt-4 bg-blue-50 border border-blue-200 rounded p-3">
                                    <p className="text-sm font-medium text-blue-800">Remarks</p>
                                    <p className="text-sm text-blue-700 mt-1">{leave.remarks}</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
