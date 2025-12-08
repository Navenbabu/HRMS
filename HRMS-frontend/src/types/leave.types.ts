export interface LeaveBalanceItem {
  leaveType: string;
  total: number;
  used: number;
  remaining: number;
}

export interface LeaveBalance {
  employeeId: string;
  year: number;
  leaveBalances: LeaveBalanceItem[];
}

export interface LeaveAttachment {
  fileName: string;
  fileUrl: string;
}

export interface LeaveApplication {
  _id: string;
  employee: {
    _id: string;
    firstName: string;
    lastName: string;
    employeeId: string;
  };
  leaveType: string;
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  appliedDate: string;
  approvedBy?: {
    _id: string;
    username: string;
  };
  approvedDate?: string;
  remarks?: string;
  attachments?: LeaveAttachment[];
}

export interface ApplyLeavePayload {
  leaveType: string;
  startDate: string;
  endDate: string;
  reason: string;
  employee?: string; // Optional if applying for self as employee
}

export interface LeaveFilters {
  status?: string;
  startDate?: string;
  endDate?: string;
  employeeId?: string;
}