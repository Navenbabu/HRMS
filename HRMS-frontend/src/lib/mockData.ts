import { User } from '@/types/auth.types';
import { Employee } from '@/types/employee.types';
import { Department, Designation, Grade } from '@/types/org.types';
import { AttendanceRecord } from '@/types/attendance.types';
import { LeaveApplication, LeaveBalance } from '@/types/leave.types';

// Mock Users
export const mockUsers: User[] = [
  {
    id: 'user-1',
    employeeId: 'emp-1',
    username: 'admin',
    email: 'admin@gov.in',
    role: 'SUPER_ADMIN',
    fullName: 'System Administrator',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'user-2',
    employeeId: 'emp-2',
    username: 'hradmin',
    email: 'hr@gov.in',
    role: 'HR_ADMIN',
    department: 'dept-1',
    designation: 'des-1',
    fullName: 'HR Administrator',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'user-3',
    employeeId: 'emp-3',
    username: 'manager',
    email: 'manager@gov.in',
    role: 'MANAGER',
    department: 'dept-2',
    designation: 'des-2',
    fullName: 'Department Manager',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'user-4',
    employeeId: 'emp-4',
    username: 'employee',
    email: 'employee@gov.in',
    role: 'EMPLOYEE',
    department: 'dept-2',
    designation: 'des-3',
    fullName: 'Regular Employee',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
  },
];

// Mock Departments
export const mockDepartments: Department[] = [
  {
    id: 'dept-1',
    code: 'ADMIN',
    name: 'Administration',
    location: 'Head Office',
    headOfDepartment: 'emp-2',
    sanctionedStrength: 50,
    workingStrength: 45,
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'dept-2',
    code: 'FIN',
    name: 'Finance',
    location: 'Head Office',
    headOfDepartment: 'emp-3',
    sanctionedStrength: 100,
    workingStrength: 95,
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'dept-3',
    code: 'IT',
    name: 'Information Technology',
    location: 'Head Office',
    sanctionedStrength: 75,
    workingStrength: 70,
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'dept-4',
    code: 'HR',
    name: 'Human Resources',
    location: 'Head Office',
    sanctionedStrength: 40,
    workingStrength: 38,
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
];

// Mock Designations
export const mockDesignations: Designation[] = [
  {
    id: 'des-1',
    code: 'DIR',
    title: 'Director',
    level: 1,
    gradeId: 'grade-1',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'des-2',
    code: 'DM',
    title: 'Deputy Manager',
    level: 2,
    gradeId: 'grade-2',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'des-3',
    code: 'AST',
    title: 'Assistant',
    level: 3,
    gradeId: 'grade-3',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'des-4',
    code: 'CLK',
    title: 'Clerk',
    level: 4,
    gradeId: 'grade-4',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
];

// Mock Grades
export const mockGrades: Grade[] = [
  {
    id: 'grade-1',
    code: 'G1',
    name: 'Grade I',
    level: 1,
    basicPay: 120000,
    minPay: 100000,
    maxPay: 150000,
    incrementAmount: 5000,
    allowances: { da: 30, hra: 24, ta: 3200 },
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'grade-2',
    code: 'G2',
    name: 'Grade II',
    level: 2,
    basicPay: 80000,
    minPay: 70000,
    maxPay: 100000,
    incrementAmount: 3000,
    allowances: { da: 30, hra: 24, ta: 2400 },
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'grade-3',
    code: 'G3',
    name: 'Grade III',
    level: 3,
    basicPay: 50000,
    minPay: 40000,
    maxPay: 70000,
    incrementAmount: 2000,
    allowances: { da: 30, hra: 24, ta: 1600 },
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'grade-4',
    code: 'G4',
    name: 'Grade IV',
    level: 4,
    basicPay: 30000,
    minPay: 25000,
    maxPay: 45000,
    incrementAmount: 1500,
    allowances: { da: 30, hra: 24, ta: 1200 },
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
];

// Mock Employees
export const mockEmployees: Employee[] = [
  {
    id: 'emp-1',
    employeeCode: 'EMP001',
    firstName: 'System',
    lastName: 'Administrator',
    fullName: 'System Administrator',
    email: 'admin@gov.in',
    phone: '+91-9876543210',
    dateOfBirth: '1980-01-15',
    gender: 'MALE',
    maritalStatus: 'MARRIED',
    department: 'dept-1',
    designation: 'des-1',
    grade: 'grade-1',
    serviceCategory: 'PERMANENT',
    dateOfJoining: '2010-01-01',
    dateOfConfirmation: '2011-01-01',
    status: 'ACTIVE',
    currentAddress: '123 Government Colony, New Delhi',
    permanentAddress: '123 Government Colony, New Delhi',
    city: 'New Delhi',
    state: 'Delhi',
    pincode: '110001',
    emergencyContactName: 'Emergency Contact',
    emergencyContactPhone: '+91-9876543211',
    emergencyContactRelation: 'Spouse',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'emp-2',
    employeeCode: 'EMP002',
    firstName: 'HR',
    lastName: 'Administrator',
    fullName: 'HR Administrator',
    email: 'hr@gov.in',
    phone: '+91-9876543220',
    dateOfBirth: '1985-03-20',
    gender: 'FEMALE',
    maritalStatus: 'MARRIED',
    department: 'dept-4',
    designation: 'des-1',
    grade: 'grade-1',
    serviceCategory: 'PERMANENT',
    dateOfJoining: '2012-06-15',
    dateOfConfirmation: '2013-06-15',
    status: 'ACTIVE',
    currentAddress: '456 Staff Quarters, New Delhi',
    permanentAddress: '456 Staff Quarters, New Delhi',
    city: 'New Delhi',
    state: 'Delhi',
    pincode: '110002',
    emergencyContactName: 'Emergency Contact',
    emergencyContactPhone: '+91-9876543221',
    emergencyContactRelation: 'Spouse',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'emp-3',
    employeeCode: 'EMP003',
    firstName: 'Department',
    lastName: 'Manager',
    fullName: 'Department Manager',
    email: 'manager@gov.in',
    phone: '+91-9876543230',
    dateOfBirth: '1982-07-10',
    gender: 'MALE',
    maritalStatus: 'MARRIED',
    department: 'dept-2',
    designation: 'des-2',
    grade: 'grade-2',
    serviceCategory: 'PERMANENT',
    dateOfJoining: '2011-03-01',
    dateOfConfirmation: '2012-03-01',
    status: 'ACTIVE',
    currentAddress: '789 Officer Colony, New Delhi',
    permanentAddress: '789 Officer Colony, New Delhi',
    city: 'New Delhi',
    state: 'Delhi',
    pincode: '110003',
    emergencyContactName: 'Emergency Contact',
    emergencyContactPhone: '+91-9876543231',
    emergencyContactRelation: 'Spouse',
    reportingOfficerId: 'emp-1',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'emp-4',
    employeeCode: 'EMP004',
    firstName: 'Regular',
    lastName: 'Employee',
    fullName: 'Regular Employee',
    email: 'employee@gov.in',
    phone: '+91-9876543240',
    dateOfBirth: '1990-11-25',
    gender: 'FEMALE',
    maritalStatus: 'SINGLE',
    department: 'dept-2',
    designation: 'des-3',
    grade: 'grade-3',
    serviceCategory: 'PERMANENT',
    dateOfJoining: '2015-08-01',
    dateOfConfirmation: '2016-08-01',
    status: 'ACTIVE',
    currentAddress: '321 Staff Residence, New Delhi',
    permanentAddress: '321 Staff Residence, New Delhi',
    city: 'New Delhi',
    state: 'Delhi',
    pincode: '110004',
    emergencyContactName: 'Emergency Contact',
    emergencyContactPhone: '+91-9876543241',
    emergencyContactRelation: 'Parent',
    reportingOfficerId: 'emp-3',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
];

// Initialize mock data in localStorage
export function initializeMockData() {
  const STORAGE_KEYS = {
    USERS: 'hrms_users',
    EMPLOYEES: 'hrms_employees',
    DEPARTMENTS: 'hrms_departments',
    DESIGNATIONS: 'hrms_designations',
    GRADES: 'hrms_grades',
    ATTENDANCE: 'hrms_attendance',
    LEAVE_APPLICATIONS: 'hrms_leave_applications',
    LEAVE_BALANCES: 'hrms_leave_balances',
    GRIEVANCES: 'hrms_grievances',
  };

  // Only initialize if not already present
  if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(mockUsers));
  }
  if (!localStorage.getItem(STORAGE_KEYS.EMPLOYEES)) {
    localStorage.setItem(STORAGE_KEYS.EMPLOYEES, JSON.stringify(mockEmployees));
  }
  if (!localStorage.getItem(STORAGE_KEYS.DEPARTMENTS)) {
    localStorage.setItem(STORAGE_KEYS.DEPARTMENTS, JSON.stringify(mockDepartments));
  }
  if (!localStorage.getItem(STORAGE_KEYS.DESIGNATIONS)) {
    localStorage.setItem(STORAGE_KEYS.DESIGNATIONS, JSON.stringify(mockDesignations));
  }
  if (!localStorage.getItem(STORAGE_KEYS.GRADES)) {
    localStorage.setItem(STORAGE_KEYS.GRADES, JSON.stringify(mockGrades));
  }
  if (!localStorage.getItem(STORAGE_KEYS.ATTENDANCE)) {
    localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify([]));
  }
  if (!localStorage.getItem(STORAGE_KEYS.LEAVE_APPLICATIONS)) {
    localStorage.setItem(STORAGE_KEYS.LEAVE_APPLICATIONS, JSON.stringify([]));
  }
  if (!localStorage.getItem(STORAGE_KEYS.LEAVE_BALANCES)) {
    // Initialize leave balances for all employees
    const leaveBalances: LeaveBalance[] = mockEmployees.flatMap(emp => [
      { employeeId: emp.id, year: 2024, leaveType: 'EL', opening: 30, earned: 30, availed: 5, balance: 55, lapsed: 0 },
      { employeeId: emp.id, year: 2024, leaveType: 'CL', opening: 0, earned: 12, availed: 2, balance: 10, lapsed: 0 },
      { employeeId: emp.id, year: 2024, leaveType: 'SL', opening: 0, earned: 15, availed: 3, balance: 12, lapsed: 0 },
    ]);
    localStorage.setItem(STORAGE_KEYS.LEAVE_BALANCES, JSON.stringify(leaveBalances));
  }
  if (!localStorage.getItem(STORAGE_KEYS.GRIEVANCES)) {
    localStorage.setItem(STORAGE_KEYS.GRIEVANCES, JSON.stringify([]));
  }
}