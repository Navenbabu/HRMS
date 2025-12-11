export const ROUTES = {
  // Auth
  LOGIN: '/login',
  CHANGE_PASSWORD: '/change-password',
  FORGOT_PASSWORD: '/forgot-password',

  // Dashboard
  DASHBOARD: '/',

  // Employees
  EMPLOYEES: '/employees',
  EMPLOYEE_DETAIL: '/employees/:id',
  EMPLOYEE_CREATE: '/employees/new',
  EMPLOYEE_EDIT: '/employees/:id/edit',
  SERVICE_BOOK: '/employees/:id/service-book',
  MY_PROFILE: '/profile',

  // Organization
  DEPARTMENTS: '/organization/departments',
  DESIGNATIONS: '/organization/designations',
  GRADES: '/organization/grades',
  ORG_CHART: '/organization/chart',
  SALARY_MATRIX: '/organization/salary-matrix',

  // Attendance
  MY_ATTENDANCE: '/attendance/my-attendance',
  TEAM_ATTENDANCE: '/attendance/team',
  ATTENDANCE_ADMIN: '/attendance/admin',
  ATTENDANCE_REPORTS: '/attendance/reports',

  // Leave
  MY_LEAVE: '/leave/my-leave',
  LEAVE_APPLY: '/leave/apply',
  LEAVE_HOLIDAYS: '/leave/holidays',
  LEAVE_APPROVAL: '/leave/approvals',
  LEAVE_ADMIN: '/leave/admin',
  LEAVE_CALENDAR: '/leave/calendar',

  // Payroll
  // Payroll
  PAYROLL_ADMIN: '/payroll/admin',
  MY_PAYSLIPS: '/payroll/my-payslips',
  PAYROLL_STRUCTURE: '/payroll/structure',

  // Performance
  PERFORMANCE_REVIEW: '/performance/review',
  PERFORMANCE_CYCLE_REVIEWS: '/performance/cycles/:cycleId/reviews',
  PERFORMANCE_REVIEW_DETAIL: '/performance/reviews/:reviewId',
  MY_PERFORMANCE: '/performance/my-performance',
  PERFORMANCE_APPROVAL: '/performance/approvals',

  // Performance Tasks (Sprint 9)
  PERFORMANCE_TASKS: '/performance/tasks',
  PERFORMANCE_TASK_CREATE: '/performance/tasks/new',
  PERFORMANCE_TASK_DETAIL: '/performance/tasks/:taskId',
  MY_GOALS: '/performance/goals',
  TEAM_GOALS: '/performance/team-goals',

  // Documents
  DOCUMENTS: '/documents',
  DOCUMENT_UPLOAD: '/documents/upload',

  // Claims
  CLAIMS_MY: '/claims/my-claims',
  CLAIMS_NEW: '/claims/new',
  CLAIMS_DETAIL: '/claims/:id',
  CLAIMS_DETAIL_VIEW: '/claims/detail/:id',
  CLAIMS_APPROVALS: '/claims/approvals',
  CLAIMS_ADMIN: '/claims/admin',

  // Notifications
  NOTIFICATIONS: '/notifications',

  // Grievances
  MY_GRIEVANCES: '/grievances/my-grievances',
  GRIEVANCE_SUBMIT: '/grievances/submit',
  GRIEVANCE_ADMIN: '/grievances/admin',

  // Reports
  REPORTS: '/reports',
  HEADCOUNT_REPORT: '/reports/headcount',
  LEAVE_REPORT: '/reports/leave',
  RETIREMENT_REPORT: '/reports/retirement',

  // Admin
  USER_MANAGEMENT: '/admin/users',
  ROLE_MANAGEMENT: '/admin/roles',
  AUDIT_LOG: '/admin/audit-log',
  SYSTEM_CONFIG: '/admin/config',
};