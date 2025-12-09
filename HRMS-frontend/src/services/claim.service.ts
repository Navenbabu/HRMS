import api from '@/lib/api';
import { Claim, ClaimCategory, ClaimFilters, ClaimPayload } from '@/types/claim.types';

const buildFormData = (data: ClaimPayload, files?: File[]) => {
  const formData = new FormData();
  Object.entries(data).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      formData.append(key, value as any);
    }
  });
  files?.forEach((file) => formData.append('receipts', file));
  return formData;
};

export const claimService = {
  async getClaims(filters?: ClaimFilters) {
    const response = await api.get('/claims', { params: filters });
    return response.data as { success: boolean; data: Claim[] };
  },

  async getClaimsApprovals(filters?: ClaimFilters) {
    const response = await api.get('/claims/approvals', { params: filters });
    return response.data as { success: boolean; data: Claim[] };
  },

  async getClaimsAdmin(filters?: ClaimFilters) {
    const response = await api.get('/claims/admin', { params: filters });
    return response.data as { success: boolean; data: Claim[] };
  },

  async getCategories() {
    const response = await api.get('/claims/categories/list');
    return response.data as { success: boolean; data: { name: string; code: string; description?: string; maxAmount?: number; requiresReceipt?: boolean; isActive: boolean; _id: string; }[] };
  },

  async getClaimById(id: string) {
    const response = await api.get(`/claims/${id}`);
    return response.data as { success: boolean; data: Claim };
  },

  async createClaim(data: ClaimPayload, files?: File[]) {
    const formData = buildFormData(data, files);
    const response = await api.post('/claims', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },

  async updateClaim(id: string, data: Partial<ClaimPayload>, files?: File[]) {
    const formData = buildFormData(data as ClaimPayload, files);
    const response = await api.put(`/claims/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },

  async submitClaim(id: string) {
    const response = await api.put(`/claims/${id}/submit`);
    return response.data;
  },

  async approveClaim(id: string) {
    const response = await api.put(`/claims/${id}/approve`);
    return response.data;
  },

  async rejectClaim(id: string, reason?: string) {
    const response = await api.put(`/claims/${id}/reject`, { reason });
    return response.data;
  },

  async markAsPaid(id: string, paymentReference?: string) {
    const response = await api.put(`/claims/${id}/mark-paid`, { paymentReference });
    return response.data;
  },

  async deleteClaim(id: string) {
    const response = await api.delete(`/claims/${id}`);
    return response.data;
  }
};

