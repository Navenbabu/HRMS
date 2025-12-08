import { UserRole } from '@/types/auth.types';

export const ROLE_LABELS: Record<UserRole, string> = {
  SUPER_ADMIN: 'System Administrator',
  HR_ADMIN: 'HR Administrator',
  DEPT_HR: 'Department HR',
  MANAGER: 'Manager',
  EMPLOYEE: 'Employee',
};

export const ROLE_PERMISSIONS: Record<UserRole, string[]> = {
  SUPER_ADMIN: [
    'users.create',
    'users.read',
    'users.update',
    'users.delete',
    'roles.manage',
    'system.config',
    'audit.view',
    'employees.all',
    'departments.manage',
    'payroll.all',
    'reports.all',
  ],
  HR_ADMIN: [
    'employees.create',
    'employees.read',
    'employees.update',
    'employees.delete',
    'attendance.manage',
    'leave.manage',
    'payroll.manage',
    'performance.manage',
    'documents.manage',
    'grievances.manage',
    'reports.view',
  ],
  DEPT_HR: [
    'employees.read',
    'employees.update',
    'attendance.view',
    'leave.approve',
    'documents.view',
    'grievances.view',
    'reports.view',
  ],
  MANAGER: [
    'employees.read',
    'attendance.team',
    'leave.approve',
    'performance.review',
    'documents.view',
    'reports.team',
  ],
  EMPLOYEE: [
    'profile.view',
    'profile.update',
    'attendance.self',
    'leave.apply',
    'payslip.view',
    'documents.self',
    'grievance.submit',
  ],
};