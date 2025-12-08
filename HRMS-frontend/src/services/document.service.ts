import api from '@/lib/api';

export interface Document {
  _id: string;
  title: string;
  type: string;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  mimeType: string;
  uploadedDate: string;
  expiryDate?: string;
  isVerified: boolean;
  verifiedBy?: any;
  verifiedDate?: string;
  remarks?: string;
  employee: any;
}

export const documentService = {
  // Get my documents
  async getMyDocuments() {
    const response = await api.get('/documents');
    return response.data;
  },

  // Upload document
  async uploadDocument(file: File, data: { title: string; type: string }) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', data.title);
    formData.append('type', data.type);
    const response = await api.post('/documents', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },

  // Delete document
  async deleteDocument(id: string) {
    const response = await api.delete(`/documents/${id}`);
    return response.data;
  },

  // Verify document (admin only)
  async verifyDocument(id: string, data: { isVerified: boolean; remarks?: string }) {
    const response = await api.put(`/documents/${id}/verify`, data);
    return response.data;
  },
};




