import api from '@/lib/api';
import { ApplyLeavePayload, LeaveApplication, LeaveBalance, LeaveFilters } from '@/types/leave.types';

export const leaveService = {
    // Apply for leave
    async applyLeave(data: ApplyLeavePayload) {
        const response = await api.post('/leaves', data);
        return response.data;
    },

    // Get leaves (history/all)
    async getLeaves(filters?: LeaveFilters) {
        const response = await api.get('/leaves', { params: filters });
        return response.data;
    },

    // Manager approvals
    async getLeavesApprovals(filters?: LeaveFilters) {
        const response = await api.get('/leaves/approvals', { params: filters });
        return response.data;
    },

    // Admin overview
    async getLeavesAdmin(filters?: LeaveFilters) {
        const response = await api.get('/leaves/admin', { params: filters });
        return response.data;
    },

    // Get leave balance
    async getLeaveBalance(employeeId: string) {
        const response = await api.get(`/leaves/balance/${employeeId}`);
        return response.data;
    },

    // Update status (Manager/Admin)
    async updateLeaveStatus(id: string, status: string, remarks?: string) {
        const response = await api.put(`/leaves/${id}/status`, { status, remarks });
        return response.data;
    },

    // Cancel leave
    async cancelLeave(id: string) {
        const response = await api.delete(`/leaves/${id}`);
        return response.data;
    },

    // Get dashboard stats
    async getLeaveStats() {
        const response = await api.get('/leaves/stats');
        return response.data;
    }
};
