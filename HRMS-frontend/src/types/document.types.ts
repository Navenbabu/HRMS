export type DocumentCategory = 
  | 'APPOINTMENT_ORDER' 
  | 'PROMOTION_ORDER' 
  | 'TRANSFER_ORDER'
  | 'EDUCATIONAL_CERTIFICATE'
  | 'EXPERIENCE_CERTIFICATE'
  | 'IDENTITY_PROOF'
  | 'ADDRESS_PROOF'
  | 'MEDICAL_CERTIFICATE'
  | 'PERFORMANCE_REPORT'
  | 'LEAVE_DOCUMENT'
  | 'OTHER';

export type DocumentStatus = 'PENDING_VERIFICATION' | 'VERIFIED' | 'REJECTED';

export interface Document {
  id: string;
  employeeId: string;
  employeeName: string;
  category: DocumentCategory;
  title: string;
  description?: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  fileUrl: string;
  status: DocumentStatus;
  uploadedBy: string;
  uploadedAt: string;
  verifiedBy?: string;
  verifiedAt?: string;
  rejectionReason?: string;
  expiryDate?: string;
  isConfidential: boolean;
  tags?: string[];
}

export interface DocumentAccessLog {
  id: string;
  documentId: string;
  userId: string;
  userName: string;
  action: 'VIEW' | 'DOWNLOAD' | 'UPLOAD' | 'DELETE';
  timestamp: string;
  ipAddress?: string;
}