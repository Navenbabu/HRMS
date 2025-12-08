export type EmployeeStatus = 'ACTIVE' | 'ON_LEAVE' | 'SUSPENDED' | 'RETIRED' | 'RESIGNED' | 'TERMINATED';
export type ServiceCategory = 'PERMANENT' | 'CONTRACT' | 'DEPUTATION' | 'TEMPORARY';
export type Gender = 'MALE' | 'FEMALE' | 'OTHER';
export type MaritalStatus = 'SINGLE' | 'MARRIED' | 'DIVORCED' | 'WIDOWED';

export interface Employee {
  id: string;
  employeeCode: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  fullName: string;
  email: string;
  phone: string;
  alternatePhone?: string;
  dateOfBirth: string;
  gender: Gender;
  maritalStatus: MaritalStatus;
  
  // Employment Details
  department: string;
  designation: string;
  grade: string;
  serviceCategory: ServiceCategory;
  dateOfJoining: string;
  dateOfConfirmation?: string;
  dateOfRetirement?: string;
  status: EmployeeStatus;
  
  // Address
  currentAddress: string;
  permanentAddress: string;
  city: string;
  state: string;
  pincode: string;
  
  // Emergency Contact
  emergencyContactName: string;
  emergencyContactPhone: string;
  emergencyContactRelation: string;
  
  // Bank Details
  bankName?: string;
  accountNumber?: string;
  ifscCode?: string;
  
  // Government IDs
  panNumber?: string;
  aadharNumber?: string;
  
  // Reporting
  reportingOfficerId?: string;
  reviewingOfficerId?: string;
  
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ServiceBookEntry {
  id: string;
  employeeId: string;
  eventType: 'APPOINTMENT' | 'PROMOTION' | 'TRANSFER' | 'DEPUTATION' | 'CONFIRMATION' | 'INCREMENT' | 'SUSPENSION' | 'RETIREMENT' | 'RESIGNATION';
  eventDate: string;
  fromDepartment?: string;
  toDepartment?: string;
  fromDesignation?: string;
  toDesignation?: string;
  fromGrade?: string;
  toGrade?: string;
  orderNumber: string;
  orderDate: string;
  remarks?: string;
  createdBy: string;
  createdAt: string;
}

export interface Transfer {
  id: string;
  employeeId: string;
  fromDepartment: string;
  toDepartment: string;
  fromDesignation: string;
  toDesignation: string;
  transferDate: string;
  orderNumber: string;
  orderDate: string;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'COMPLETED';
  approvedBy?: string;
  approvedAt?: string;
  remarks?: string;
  createdAt: string;
}