# Government HRMS Frontend Prototype - Development TODO

## Project Overview
Building a comprehensive government-grade HRMS frontend prototype with React + TypeScript + Shadcn-UI for ~7,000 users.

## Core Architecture Files

### 1. Types & Interfaces (src/types/)
- `auth.types.ts` - User, Role, Permission types
- `employee.types.ts` - Employee, ServiceBook, Transfer types
- `org.types.ts` - Department, Designation, Grade types
- `attendance.types.ts` - Attendance record types
- `leave.types.ts` - Leave application, balance types
- `payroll.types.ts` - Salary, Payslip, Deduction types
- `performance.types.ts` - ACR/APAR types
- `document.types.ts` - Document metadata types
- `grievance.types.ts` - Grievance types
- `common.types.ts` - Pagination, Filter, Response types

### 2. Mock Data & Storage (src/lib/)
- `mockData.ts` - Initial seed data for all modules
- `localStorage.ts` - LocalStorage wrapper with type safety
- `api.ts` - Mock API functions simulating backend calls

### 3. Context & State Management (src/contexts/)
- `AuthContext.tsx` - Authentication state and methods
- `ThemeContext.tsx` - Theme switching (light/dark)

### 4. Layouts (src/layouts/)
- `AuthLayout.tsx` - Layout for login/auth pages
- `MainLayout.tsx` - Main app layout with sidebar and navbar
- `Sidebar.tsx` - Navigation sidebar with role-based menu
- `Navbar.tsx` - Top navigation bar with user profile

### 5. Routing (src/routes/)
- `AppRouter.tsx` - Main routing configuration
- `ProtectedRoute.tsx` - Route guard for authenticated users
- `RoleRoute.tsx` - Route guard for role-based access

### 6. Pages - Authentication (src/pages/auth/)
- `LoginPage.tsx` - Login form with role selection
- `ForgotPasswordPage.tsx` - Password reset request

### 7. Pages - Dashboard (src/pages/dashboard/)
- `DashboardPage.tsx` - Role-based dashboard with metrics

### 8. Pages - Employees (src/pages/employees/)
- `EmployeeListPage.tsx` - Employee list with search/filter
- `EmployeeDetailPage.tsx` - Employee profile and service book
- `EmployeeFormPage.tsx` - Add/Edit employee form
- `ServiceBookPage.tsx` - Complete service history

### 9. Pages - Organization (src/pages/org/)
- `DepartmentPage.tsx` - Department management
- `DesignationPage.tsx` - Designation management
- `GradePage.tsx` - Grade/Pay scale management
- `OrgChartPage.tsx` - Organization hierarchy visualization

### 10. Pages - Attendance (src/pages/attendance/)
- `MyAttendancePage.tsx` - Employee self-attendance
- `TeamAttendancePage.tsx` - Manager view of team attendance
- `AttendanceAdminPage.tsx` - HR admin attendance management
- `AttendanceReportPage.tsx` - Attendance reports and analytics

### 11. Pages - Leave (src/pages/leave/)
- `LeaveApplicationPage.tsx` - Apply for leave
- `MyLeavePage.tsx` - Employee leave history and balance
- `LeaveApprovalPage.tsx` - Manager leave approval queue
- `LeaveAdminPage.tsx` - HR admin leave management
- `LeaveCalendarPage.tsx` - Team leave calendar view

### 12. Pages - Payroll (src/pages/payroll/)
- `PayrollRunPage.tsx` - HR admin payroll processing
- `PayslipPage.tsx` - Employee payslip viewing
- `SalaryStructurePage.tsx` - Salary component setup

### 13. Pages - Performance (src/pages/performance/)
- `PerformanceReviewPage.tsx` - ACR/APAR form
- `MyPerformancePage.tsx` - Employee performance history
- `PerformanceApprovalPage.tsx` - Manager/reviewer workflow

### 14. Pages - Documents (src/pages/documents/)
- `DocumentListPage.tsx` - Employee documents list
- `DocumentUploadPage.tsx` - Document upload interface

### 15. Pages - Grievances (src/pages/grievances/)
- `GrievanceListPage.tsx` - Employee grievances
- `GrievanceFormPage.tsx` - Submit new grievance
- `GrievanceAdminPage.tsx` - HR admin grievance management

### 16. Pages - Reports (src/pages/reports/)
- `ReportsPage.tsx` - Report dashboard with filters
- `HeadcountReportPage.tsx` - Sanctioned vs working strength
- `LeaveReportPage.tsx` - Leave utilization reports
- `RetirementReportPage.tsx` - Upcoming retirements

### 17. Pages - Admin (src/pages/admin/)
- `UserManagementPage.tsx` - User account management
- `RoleManagementPage.tsx` - Role and permission setup
- `AuditLogPage.tsx` - System audit log viewer
- `SystemConfigPage.tsx` - System configuration

### 18. Reusable Components (src/components/)
- `DataTable.tsx` - Reusable table with sorting/pagination
- `StatCard.tsx` - Dashboard metric card
- `PageHeader.tsx` - Page title and breadcrumbs
- `StatusBadge.tsx` - Status indicator badges
- `ConfirmDialog.tsx` - Confirmation modal
- `LoadingSpinner.tsx` - Loading state component
- `EmptyState.tsx` - Empty data state
- `FilterPanel.tsx` - Reusable filter sidebar
- `ExportButton.tsx` - Export to Excel/PDF button

### 19. Form Components (src/components/forms/)
- `EmployeeBasicForm.tsx` - Employee basic info form
- `EmployeeContactForm.tsx` - Contact details form
- `LeaveApplicationForm.tsx` - Leave application form
- `GrievanceForm.tsx` - Grievance submission form
- `PerformanceReviewForm.tsx` - ACR/APAR form

### 20. Utility Functions (src/utils/)
- `date.utils.ts` - Date formatting and calculations
- `validation.utils.ts` - Form validation helpers
- `export.utils.ts` - Export to Excel/PDF functions
- `format.utils.ts` - Number, currency formatting

### 21. Constants (src/constants/)
- `roles.ts` - Role definitions and permissions
- `leaveTypes.ts` - Leave type configurations
- `employeeStatus.ts` - Employee status options
- `routes.ts` - Route path constants

## Implementation Strategy

### Phase 1: Core Setup (Task 1-2)
1. Set up all type definitions
2. Create mock data and localStorage utilities
3. Build authentication context and pages
4. Set up routing with protected routes
5. Create main layout with sidebar/navbar

### Phase 2: Employee & Organization (Task 3-5)
6. Build dashboard with role-based views
7. Create employee management pages
8. Build organization master data pages

### Phase 3: Attendance & Leave (Task 6-7)
9. Create attendance management module
10. Build leave management module

### Phase 4: Payroll & Performance (Task 8-9)
11. Create payroll module
12. Build performance/ACR module

### Phase 5: Documents & Grievances (Task 10-11)
13. Create document management
14. Build grievance system

### Phase 6: Reports & Admin (Task 12-13)
15. Create reports and analytics
16. Build admin and system configuration

### Phase 7: Integration & Polish (Task 14)
17. Integrate all modules
18. Add loading states and error handling
19. Test all workflows
20. Final UI polish

## Technical Notes
- All data stored in localStorage (browser-based persistence)
- Mock API calls with setTimeout to simulate network delay
- Role-based UI rendering (hide/show features based on user role)
- Responsive design for desktop and tablet
- Export functionality using client-side libraries
- Charts using recharts library
- Date handling using date-fns library