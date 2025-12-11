import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { ProtectedRoute } from './ProtectedRoute';
import { ROUTES } from '@/constants/routes';

// Layouts
import AuthLayout from '@/layouts/AuthLayout';
import MainLayout from '@/layouts/MainLayout';

// Auth Pages
import LoginPage from '@/pages/auth/LoginPage';
import ChangePasswordPage from '@/pages/auth/ChangePasswordPage';

// Dashboard
import DashboardPage from '@/pages/dashboard/DashboardPage';

// Employees
import EmployeeListPage from '@/pages/employees/EmployeeListPage';
import EmployeeDetailPage from '@/pages/employees/EmployeeDetailPage';
import EmployeeCreatePage from '@/pages/employees/EmployeeCreatePage';
import MyProfilePage from '@/pages/employees/MyProfilePage';

// Organization
import DepartmentPage from '@/pages/org/DepartmentPage';
import DesignationPage from '@/pages/org/DesignationPage';
import GradePage from '@/pages/org/GradePage';
import SalaryMatrixPage from '@/pages/payroll/SalaryMatrixPage';

// Attendance
import MyAttendancePage from '@/pages/attendance/MyAttendancePage';
import TeamAttendancePage from '@/pages/attendance/TeamAttendancePage';
import AttendanceAdminPage from '@/pages/attendance/AttendanceAdminPage';

// Leave
import MyLeavePage from '@/pages/leave/MyLeavePage';
import LeaveApplicationPage from '@/pages/leave/LeaveApplicationPage';
import LeaveApprovalPage from '@/pages/leave/LeaveApprovalPage';
import LeaveAdminPage from '@/pages/leave/LeaveAdminPage';
import HolidayPage from '@/pages/leave/HolidayPage';

// Payroll
import MyPayslipsPage from '@/pages/payroll/MyPayslipsPage';
import PayrollAdminPage from '@/pages/payroll/PayrollAdminPage';

// Performance
import PerformanceDashboard from '@/pages/performance/PerformanceDashboard';
import PerformanceCycleAdmin from '@/pages/performance/PerformanceCycleAdmin';
import CycleReviewsPage from '@/pages/performance/CycleReviewsPage';
import AdminReviewDetailPage from '@/pages/performance/AdminReviewDetailPage';
// Sprint 9 Tasks
import TaskListPage from '@/pages/performance/tasks/TaskListPage';
import CreateTaskPage from '@/pages/performance/tasks/CreateTaskPage';
import MyGoalsPage from '@/pages/performance/goals/MyGoalsPage';
import GoalDetailPage from '@/pages/performance/goals/GoalDetailPage';
import TeamGoalsDashboard from '@/pages/performance/goals/TeamGoalsDashboard';

// Documents
import DocumentListPage from '@/pages/documents/DocumentListPage';

// Grievances
import MyGrievancesPage from '@/pages/grievances/MyGrievancesPage';
import GrievanceFormPage from '@/pages/grievances/GrievanceFormPage';
import GrievanceAdminPage from '@/pages/grievances/GrievanceAdminPage';

// Notifications
import NotificationCenterPage from '@/pages/notifications/NotificationCenterPage';

// Claims
import MyClaimsPage from '@/pages/claims/MyClaimsPage';
import ClaimFormPage from '@/pages/claims/ClaimFormPage';
import ClaimDetailPage from '@/pages/claims/ClaimDetailPage';
import ClaimApprovalPage from '@/pages/claims/ClaimApprovalPage';
import ClaimAdminPage from '@/pages/claims/ClaimAdminPage';

// Reports
import ReportsPage from '@/pages/reports/ReportsPage';

// Admin
import UserManagementPage from '@/pages/admin/UserManagementPage';
import AuditLogPage from '@/pages/admin/AuditLogPage';

export function AppRouter() {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      {/* Auth Routes */}
      <Route element={<AuthLayout />}>
        <Route
          path={ROUTES.LOGIN}
          element={isAuthenticated ? <Navigate to={ROUTES.DASHBOARD} replace /> : <LoginPage />}
        />
        <Route path={ROUTES.CHANGE_PASSWORD} element={<ChangePasswordPage />} />
      </Route>

      {/* Protected Routes */}
      <Route element={<MainLayout />}>
        <Route path={ROUTES.DASHBOARD} element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />

        {/* Employees - ORDER MATTERS! Specific routes before wildcards */}
        <Route path={ROUTES.MY_PROFILE} element={<ProtectedRoute><MyProfilePage /></ProtectedRoute>} />
        <Route path={ROUTES.EMPLOYEE_CREATE} element={<ProtectedRoute><EmployeeCreatePage /></ProtectedRoute>} />
        <Route path={ROUTES.EMPLOYEES} element={<ProtectedRoute requiredPermission="employees.read"><EmployeeListPage /></ProtectedRoute>} />
        <Route path="/employees/:id" element={<ProtectedRoute requiredPermission="employees.read"><EmployeeDetailPage /></ProtectedRoute>} />
        <Route path="/employees/:id/edit" element={<ProtectedRoute requiredPermission="employees.update"><EmployeeCreatePage /></ProtectedRoute>} />

        {/* Organization */}
        <Route path={ROUTES.DEPARTMENTS} element={<ProtectedRoute requiredRole={['admin', 'hr_admin']}><DepartmentPage /></ProtectedRoute>} />
        <Route path={ROUTES.DESIGNATIONS} element={<ProtectedRoute requiredRole={['admin', 'hr_admin']}><DesignationPage /></ProtectedRoute>} />
        <Route path={ROUTES.GRADES} element={<ProtectedRoute requiredRole={['admin', 'hr_admin']}><GradePage /></ProtectedRoute>} />
        <Route path={ROUTES.SALARY_MATRIX} element={<ProtectedRoute requiredRole={['admin', 'hr_admin', 'manager']}><SalaryMatrixPage /></ProtectedRoute>} />

        {/* Attendance */}
        <Route path={ROUTES.MY_ATTENDANCE} element={<ProtectedRoute><MyAttendancePage /></ProtectedRoute>} />
        <Route path={ROUTES.TEAM_ATTENDANCE} element={<ProtectedRoute requiredRole={['manager', 'hr_admin', 'admin']}><TeamAttendancePage /></ProtectedRoute>} />
        <Route path={ROUTES.ATTENDANCE_ADMIN} element={<ProtectedRoute requiredRole={['hr_admin', 'admin']}><AttendanceAdminPage /></ProtectedRoute>} />

        {/* Leave */}
        <Route path={ROUTES.MY_LEAVE} element={<ProtectedRoute><MyLeavePage /></ProtectedRoute>} />
        <Route path={ROUTES.LEAVE_APPLY} element={<ProtectedRoute><LeaveApplicationPage /></ProtectedRoute>} />
        <Route path={ROUTES.LEAVE_HOLIDAYS} element={<ProtectedRoute><HolidayPage /></ProtectedRoute>} />
        <Route path={ROUTES.LEAVE_APPROVAL} element={<ProtectedRoute requiredRole={['manager', 'hr_admin', 'admin']}><LeaveApprovalPage /></ProtectedRoute>} />
        <Route path={ROUTES.LEAVE_ADMIN} element={<ProtectedRoute requiredRole={['hr_admin', 'admin']}><LeaveAdminPage /></ProtectedRoute>} />

        {/* Payroll */}
        <Route path={ROUTES.MY_PAYSLIPS} element={<ProtectedRoute><MyPayslipsPage /></ProtectedRoute>} />
        <Route path={ROUTES.PAYROLL_ADMIN} element={<ProtectedRoute requiredRole={['hr_admin', 'admin']}><PayrollAdminPage /></ProtectedRoute>} />

        {/* Performance */}
        <Route path={ROUTES.MY_PERFORMANCE} element={<ProtectedRoute><PerformanceDashboard /></ProtectedRoute>} />
        {/* Performance - Sprint 9 Enhanced */}
        <Route path={ROUTES.PERFORMANCE_REVIEW} element={<ProtectedRoute requiredRole={['admin', 'hr_admin']}><PerformanceCycleAdmin /></ProtectedRoute>} />
        <Route path={ROUTES.PERFORMANCE_CYCLE_REVIEWS} element={<ProtectedRoute requiredRole={['admin', 'hr_admin']}><CycleReviewsPage /></ProtectedRoute>} />
        <Route path={ROUTES.PERFORMANCE_REVIEW_DETAIL} element={<ProtectedRoute requiredRole={['admin', 'hr_admin']}><AdminReviewDetailPage /></ProtectedRoute>} />

        <Route path={ROUTES.PERFORMANCE_TASKS} element={<ProtectedRoute requiredRole={['admin', 'manager']}><TaskListPage /></ProtectedRoute>} />
        <Route path={ROUTES.PERFORMANCE_TASK_CREATE} element={<ProtectedRoute requiredRole={['admin', 'manager']}><CreateTaskPage /></ProtectedRoute>} />
        <Route path={ROUTES.MY_GOALS} element={<ProtectedRoute><MyGoalsPage /></ProtectedRoute>} />
        <Route path="/performance/goals/:goalId" element={<ProtectedRoute><GoalDetailPage /></ProtectedRoute>} />
        <Route path={ROUTES.TEAM_GOALS} element={<ProtectedRoute requiredRole={['admin', 'manager']}><TeamGoalsDashboard /></ProtectedRoute>} />


        {/* Documents */}
        <Route path={ROUTES.DOCUMENTS} element={<ProtectedRoute><DocumentListPage /></ProtectedRoute>} />

        {/* Claims */}
        <Route path={ROUTES.CLAIMS_MY} element={<ProtectedRoute><MyClaimsPage /></ProtectedRoute>} />
        <Route path={ROUTES.CLAIMS_NEW} element={<ProtectedRoute><ClaimFormPage /></ProtectedRoute>} />
        <Route path={ROUTES.CLAIMS_DETAIL} element={<ProtectedRoute><ClaimFormPage /></ProtectedRoute>} />
        <Route path={ROUTES.CLAIMS_DETAIL_VIEW} element={<ProtectedRoute><ClaimDetailPage /></ProtectedRoute>} />
        <Route path={ROUTES.CLAIMS_APPROVALS} element={<ProtectedRoute requiredRole={['manager', 'hr_admin', 'admin']}><ClaimApprovalPage /></ProtectedRoute>} />
        <Route path={ROUTES.CLAIMS_ADMIN} element={<ProtectedRoute requiredRole={['hr_admin', 'admin']}><ClaimAdminPage /></ProtectedRoute>} />

        {/* Notifications */}
        <Route path={ROUTES.NOTIFICATIONS} element={<ProtectedRoute><NotificationCenterPage /></ProtectedRoute>} />

        {/* Grievances */}
        <Route path={ROUTES.MY_GRIEVANCES} element={<ProtectedRoute><MyGrievancesPage /></ProtectedRoute>} />
        <Route path={ROUTES.GRIEVANCE_SUBMIT} element={<ProtectedRoute><GrievanceFormPage /></ProtectedRoute>} />
        <Route path={ROUTES.GRIEVANCE_ADMIN} element={<ProtectedRoute requiredRole={['hr_admin', 'admin']}><GrievanceAdminPage /></ProtectedRoute>} />

        {/* Reports */}
        <Route path={ROUTES.REPORTS} element={<ProtectedRoute requiredPermission="reports.view"><ReportsPage /></ProtectedRoute>} />

        {/* Admin */}
        <Route path={ROUTES.USER_MANAGEMENT} element={<ProtectedRoute requiredRole="admin"><UserManagementPage /></ProtectedRoute>} />
        <Route path={ROUTES.AUDIT_LOG} element={<ProtectedRoute requiredRole="admin"><AuditLogPage /></ProtectedRoute>} />
      </Route>

      {/* 404 */}
      <Route path="*" element={<Navigate to={ROUTES.DASHBOARD} replace />} />
    </Routes>
  );
}