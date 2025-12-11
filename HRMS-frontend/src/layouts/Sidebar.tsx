import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { ROUTES } from '@/constants/routes';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Users,
  Building2,
  Calendar,
  Briefcase,
  DollarSign,
  TrendingUp,
  FileText,
  MessageSquare,
  BarChart3,
  Settings,
  ChevronRight,
} from 'lucide-react';
import { useState } from 'react';

import { UserRole } from '@/types/auth.types';

interface NavItem {
  label: string;
  icon?: React.ReactNode;
  path?: string;
  children?: NavItem[];
  roles?: UserRole[];
  permission?: string;
}

const navigationItems: NavItem[] = [
  {
    label: 'Dashboard',
    icon: <LayoutDashboard className="w-5 h-5" />,
    path: ROUTES.DASHBOARD,
  },
  {
    label: 'Employees',
    icon: <Users className="w-5 h-5" />,
    path: ROUTES.EMPLOYEES,
    permission: 'employees.read',
  },
  {
    label: 'Organization',
    icon: <Building2 className="w-5 h-5" />,
    roles: ['admin', 'hr_admin'] as UserRole[],
    children: [
      { label: 'Departments', path: ROUTES.DEPARTMENTS },
      { label: 'Designations', path: ROUTES.DESIGNATIONS },
      { label: 'Grades', path: ROUTES.GRADES },
      { label: 'Salary Matrix', path: ROUTES.SALARY_MATRIX }, // New Link
    ],
  },
  {
    label: 'Attendance',
    icon: <Calendar className="w-5 h-5" />,
    children: [
      { label: 'My Attendance', path: ROUTES.MY_ATTENDANCE },
      { label: 'Team Attendance', path: ROUTES.TEAM_ATTENDANCE, roles: ['manager', 'hr_admin', 'admin'] as UserRole[] },
      { label: 'Admin Panel', path: ROUTES.ATTENDANCE_ADMIN, roles: ['hr_admin', 'admin'] as UserRole[] },
    ],
  },
  {
    label: 'Leave',
    icon: <Briefcase className="w-5 h-5" />,
    children: [
      { label: 'My Leave', path: ROUTES.MY_LEAVE },
      { label: 'Apply Leave', path: ROUTES.LEAVE_APPLY },
      { label: 'Holidays', path: ROUTES.LEAVE_HOLIDAYS },
      { label: 'Approvals', path: ROUTES.LEAVE_APPROVAL, roles: ['manager', 'hr_admin', 'admin'] as UserRole[] },
      { label: 'Admin Panel', path: ROUTES.LEAVE_ADMIN, roles: ['hr_admin', 'admin'] as UserRole[] },
    ],
  },
  {
    label: 'Payroll',
    icon: <DollarSign className="w-5 h-5" />,
    children: [
      { label: 'My Payslips', path: ROUTES.MY_PAYSLIPS },
      { label: 'Admin Panel', path: ROUTES.PAYROLL_ADMIN, roles: ['hr_admin', 'admin'] as UserRole[] },
    ],
  },
  {
    label: 'Performance',
    icon: <TrendingUp className="w-5 h-5" />,
    children: [
      { label: 'My Performance', path: ROUTES.MY_PERFORMANCE },
      { label: 'My Goals', path: ROUTES.MY_GOALS }, // Employee: My Tasks/Goals
      { label: 'Review Cycles', path: ROUTES.PERFORMANCE_REVIEW, roles: ['manager', 'hr_admin', 'admin'] },
      { label: 'Manage Tasks', path: ROUTES.PERFORMANCE_TASKS, roles: ['manager', 'admin'] }, // Admin/Manager: Create/Assign
      { label: 'Team Goals', path: ROUTES.TEAM_GOALS, roles: ['manager', 'admin'] }, // Manager: View Team Status
    ],
  },
  {
    label: 'Documents',
    icon: <FileText className="w-5 h-5" />,
    path: ROUTES.DOCUMENTS,
  },
  {
    label: 'Claims',
    icon: <DollarSign className="w-5 h-5" />,
    children: [
      { label: 'My Claims', path: ROUTES.CLAIMS_MY },
      { label: 'Submit Claim', path: ROUTES.CLAIMS_NEW },
      { label: 'Approvals', path: ROUTES.CLAIMS_APPROVALS, roles: ['manager', 'hr_admin', 'admin'] as UserRole[] },
      { label: 'Admin Panel', path: ROUTES.CLAIMS_ADMIN, roles: ['hr_admin', 'admin'] as UserRole[] },
    ],
  },
  {
    label: 'Grievances',
    icon: <MessageSquare className="w-5 h-5" />,
    children: [
      { label: 'My Grievances', path: ROUTES.MY_GRIEVANCES },
      { label: 'Submit New', path: ROUTES.GRIEVANCE_SUBMIT },
      { label: 'Admin Panel', path: ROUTES.GRIEVANCE_ADMIN, roles: ['hr_admin', 'admin'] as UserRole[] },
    ],
  },
  {
    label: 'Reports',
    icon: <BarChart3 className="w-5 h-5" />,
    path: ROUTES.REPORTS,
    permission: 'reports.view',
  },
  {
    label: 'Admin',
    icon: <Settings className="w-5 h-5" />,
    roles: ['admin'] as UserRole[],
    children: [
      { label: 'User Management', path: ROUTES.USER_MANAGEMENT },
      { label: 'Audit Log', path: ROUTES.AUDIT_LOG },
    ],
  },
];

export default function Sidebar() {
  const location = useLocation();
  const { hasRole, hasPermission } = useAuth();
  const [openKey, setOpenKey] = useState<string | null>(null);

  const shouldShowItem = (item: NavItem): boolean => {
    if (item.roles && !hasRole(item.roles)) return false;
    if (item.permission && !hasPermission(item.permission)) return false;
    return true;
  };

  const renderNavItem = (item: NavItem, depth = 0) => {
    if (!shouldShowItem(item)) return null;

    const isActive = item.path === location.pathname;
    const hasChildren = item.children && item.children.length > 0;
    const isOpen = openKey === item.label;

    if (hasChildren) {
      return (
        <div key={item.label} className="mb-1">
          <button
            onClick={() => setOpenKey((prev) => prev === item.label ? null : item.label)}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium",
              "text-gray-700 hover:bg-gray-100",
              isOpen && "bg-gray-100"
            )}
          >
            {item.icon}
            <span className="flex-1 text-left">{item.label}</span>
            <ChevronRight className={cn("w-4 h-4 transition-transform", isOpen && "rotate-90")} />
          </button>
          {isOpen && (
            <div className="ml-4 mt-1 space-y-1">
              {item.children?.map(child => renderNavItem(child, depth + 1))}
            </div>
          )}
        </div>
      );
    }

    return (
      <Link
        key={item.label}
        to={item.path || '#'}
        className={cn(
          "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
          isActive
            ? "bg-blue-600 text-white"
            : "text-gray-700 hover:bg-gray-100",
          depth > 0 && "ml-4"
        )}
      >
        {depth === 0 && item.icon}
        <span>{item.label}</span>
      </Link>
    );
  };

  return (
    <aside className="w-64 bg-white border-r border-gray-200 h-screen overflow-y-auto">
      <div className="p-6">
        <h1 className="text-2xl font-bold text-blue-600">Gov HRMS</h1>
        <p className="text-xs text-gray-500 mt-1">Human Resource Management</p>
      </div>

      <nav className="px-3 pb-6 space-y-1">
        {navigationItems.map(item => renderNavItem(item))}
      </nav>
    </aside>
  );
}