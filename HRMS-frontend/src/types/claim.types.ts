export type ClaimStatus = 'draft' | 'submitted' | 'approved' | 'rejected' | 'paid';

export type ClaimCategory = string;

export interface ClaimReceipt {
  fileName: string;
  fileUrl: string;
  fileSize: number;
  mimeType: string;
}

export interface Claim {
  _id: string;
  claimNumber: string;
  employee: string | {
    _id: string;
    firstName: string;
    lastName: string;
    employeeId: string;
  };
  user: string;
  category: ClaimCategory;
  title: string;
  description?: string;
  amount: number;
  currency: string;
  claimDate: string;
  receipts: ClaimReceipt[];
  status: ClaimStatus;
  submittedDate?: string;
  approvedBy?: string | {
    _id: string;
    username: string;
    email: string;
  };
  approvedDate?: string;
  rejectedBy?: string | {
    _id: string;
    username: string;
    email: string;
  };
  rejectedDate?: string;
  rejectionReason?: string;
  paidDate?: string;
  paymentReference?: string;
  remarks?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ClaimFilters {
  status?: ClaimStatus;
  category?: ClaimCategory;
  employeeId?: string;
}

export interface ClaimPayload {
  category: ClaimCategory;
  title: string;
  description?: string;
  amount: number;
  currency?: string;
  claimDate: string;
  remarks?: string;
}

