export type GrievanceCategory = 
  | 'SALARY_ISSUE'
  | 'LEAVE_ISSUE'
  | 'PROMOTION'
  | 'TRANSFER'
  | 'WORKPLACE_HARASSMENT'
  | 'DISCRIMINATION'
  | 'FACILITY_ISSUE'
  | 'POLICY_CLARIFICATION'
  | 'OTHER';

export type GrievanceStatus = 
  | 'SUBMITTED'
  | 'ACKNOWLEDGED'
  | 'UNDER_INVESTIGATION'
  | 'RESOLVED'
  | 'CLOSED'
  | 'ESCALATED';

export type GrievancePriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export interface Grievance {
  id: string;
  ticketNumber: string;
  employeeId: string;
  employeeName: string;
  department: string;
  designation: string;
  category: GrievanceCategory;
  subject: string;
  description: string;
  priority: GrievancePriority;
  status: GrievanceStatus;
  isAnonymous: boolean;
  
  submittedDate: string;
  acknowledgedDate?: string;
  resolvedDate?: string;
  closedDate?: string;
  
  assignedTo?: string;
  assignedToName?: string;
  assignedDate?: string;
  
  attachments?: string[];
  
  createdAt: string;
  updatedAt: string;
}

export interface GrievanceResponse {
  id: string;
  grievanceId: string;
  respondedBy: string;
  respondedByName: string;
  responseText: string;
  actionTaken?: string;
  status: GrievanceStatus;
  isInternal: boolean;
  attachments?: string[];
  respondedAt: string;
}

export interface GrievanceEscalation {
  id: string;
  grievanceId: string;
  escalatedFrom: string;
  escalatedTo: string;
  escalatedBy: string;
  reason: string;
  escalatedAt: string;
}