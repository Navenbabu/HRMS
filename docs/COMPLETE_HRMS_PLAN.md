# Complete HRMS Implementation Plan - Admin & Employee Features

## Current Status Analysis

### ✅ Already Implemented
- Employee CRUD (Create, Read, List)
- Department/Designation/Grade seeding
- Login authentication (username-based)
- Basic dashboard
- Organization structure
- Employee list with government data

### ❌ Missing Critical Features

#### Admin Side
- Edit/Delete employees
- Attendance management & approval
- Leave approval system
- Payroll processing & generation
- Claims approval
- Department/Grade/Designation management UI
- User & role management
- Password reset functionality
- Reports & analytics
- System configuration

#### Employee Side
- Email-based login
- Self-service portal
- All 6 employee modules (attendance, leave, payroll, profile, notifications, claims)

---

## Complete Feature List

### 🔴 **PHASE 1: Core Authentication & User Management** (Priority: CRITICAL)

#### 1.1 Employee Login System
- [x] Auto-create User account when creating Employee
- [ ] Email-based login (instead of username)
- [ ] Forced password change on first login
- [ ] Change password page

**Files to Modify:**
- `employee.controller.js` - Add User creation
- `User.js` model - Add `employee`, `mustChangePassword` fields
- `Employee.js` model - Add `user` reference
- `auth.controller.js` - Support email login
- `LoginPage.tsx` - Change to email input
- `AuthContext.tsx` - Handle password change redirect
- `ChangePasswordPage.tsx` (NEW)

#### 1.2 Admin - User Management
- [ ] View all users (admin/manager/employee)
- [ ] Assign/modify roles and permissions
- [ ] Reset employee password
- [ ] Deactivate/reactivate user accounts
- [ ] Bulk user operations

**New Pages:**
- `UserListPage.tsx`
- `UserEditPage.tsx`

---

### 🟠 **PHASE 2: Employee Self-Service Portal** (Priority: HIGH)

#### 2.1 Employee Dashboard
- [ ] Quick stats (Leave Balance, Attendance %, Claims)
- [ ] Recent notifications
- [ ] Upcoming holidays
- [ ] Action items (pending tasks)

**New Page:** `EmployeeDashboard.tsx`

#### 2.2 Attendance Module (Employee)
- [ ] View monthly attendance calendar
- [ ] View attendance history
- [ ] Request attendance correction
- [ ] Mark attendance (if applicable)

**New Backend:**
- Attendance model & endpoints
- `/attendance/my-attendance`
- `/attendance/correction-request`

**New Pages:**
- `MyAttendancePage.tsx`
- `AttendanceCorrectionPage.tsx`

#### 2.3 Leave Module (Employee)
- [ ] Apply for leave
- [ ] View leave balance
- [ ] View leave history
- [ ] Cancel pending leave
- [ ] View holiday calendar

**New Backend:**
- Leave model & endpoints
- `/leave/apply`
- `/leave/my-balance`
- `/leave/my-history`

**New Pages:**
- `ApplyLeavePage.tsx`
- `MyLeavePage.tsx`
- `HolidayCalendarPage.tsx`

#### 2.4 Payroll Module (Employee)
- [ ] View payslips list
- [ ] Download payslip PDF
- [ ] View salary structure
- [ ] View tax deductions
- [ ] Download Form 16

**New Backend:**
- Payroll model & endpoints
- `/payroll/my-payslips`
- `/payroll/download/:id`

**New Pages:**
- `MyPayslipsPage.tsx`
- `SalaryStructurePage.tsx`

#### 2.5 Profile Module (Employee)
- [ ] View/edit personal details
- [ ] Upload documents (ID proof, certificates)
- [ ] View employment history
- [ ] View reporting manager
- [ ] Emergency contact details

**New Backend:**
- `/employee/my-profile`
- `/employee/upload-document`

**New Pages:**
- `MyProfilePage.tsx`
- `DocumentsPage.tsx`

#### 2.6 Claims Module (Employee)
- [ ] Submit expense claim
- [ ] Upload receipts
- [ ] Track claim status
- [ ] View claim history

**New Backend:**
- Claims model & endpoints
- `/claims/submit`
- `/claims/my-claims`

**New Pages:**
- `SubmitClaimPage.tsx`
- `MyClaimsPage.tsx`

#### 2.7 Notifications
- [ ] Real-time notification bell
- [ ] Notification list
- [ ] Mark as read
- [ ] Notification types (leave, attendance, payroll, claims)

**New Backend:**
- Notification model
- WebSocket for real-time

**New Component:**
- `NotificationBell.tsx`

---

### 🟡 **PHASE 3: Admin - Employee Management** (Priority: HIGH)

#### 3.1 Employee CRUD - Missing Features
- [x] Create employee (done)
- [x] View employee list (done)
- [ ] Edit employee details
- [ ] Deactivate/terminate employee
- [ ] View employee details page
- [ ] Employee CSV bulk upload (backend done, need frontend)
- [ ] Download employee template
- [ ] Reset employee password

**Files to Add/Modify:**
- `EmployeeEditPage.tsx` (NEW)
- `EmployeeDetailPage.tsx` (exists, needs completion)
- `EmployeeBulkUploadPage.tsx` (NEW)

---

### 🟡 **PHASE 4: Admin - Attendance Management** (Priority: HIGH)

#### 4.1 Attendance Admin Features
- [ ] View all employee attendance
- [ ] Mark/edit attendance manually
- [ ] Approve/reject correction requests
- [ ] Attendance reports (daily/monthly)
- [ ] Export attendance data
- [ ] Bulk attendance upload

**New Backend:**
- `/admin/attendance/all`
- `/admin/attendance/correction-requests`
- `/admin/attendance/approve/:id`

**New Pages:**
- `AttendanceManagementPage.tsx`
- `AttendanceCorrectionRequestsPage.tsx`
- `AttendanceReportsPage.tsx`

---

### 🟡 **PHASE 5: Admin - Leave Management** (Priority: HIGH)

#### 5.1 Leave Admin Features
- [ ] View all leave requests
- [ ] Approve/reject leave
- [ ] Configure leave types
- [ ] Set leave balances
- [ ] Bulk leave allocation
- [ ] Leave reports

**New Backend:**
- `/admin/leave/requests`
- `/admin/leave/approve/:id`
- `/admin/leave/configure-types`

**New Pages:**
- `LeaveRequestsPage.tsx`
- `LeaveConfigurationPage.tsx`
- `LeaveReportsPage.tsx`

---

### 🟢 **PHASE 6: Admin - Payroll Management** (Priority: MEDIUM)

#### 6.1 Payroll Admin Features
- [ ] Generate monthly payslips
- [ ] Process payroll
- [ ] Configure salary components
- [ ] Tax calculations
- [ ] Payroll reports
- [ ] Bulk payroll processing
- [ ] Export payroll data

**New Backend:**
- Payroll processing logic
- `/admin/payroll/generate`
- `/admin/payroll/process-month`

**New Pages:**
- `PayrollProcessingPage.tsx`
- `SalaryConfigurationPage.tsx`
- `PayrollReportsPage.tsx`

---

### 🟢 **PHASE 7: Admin - Claims Management** (Priority: MEDIUM)

#### 7.1 Claims Admin Features
- [ ] View all claims
- [ ] Approve/reject claims
- [ ] View claim receipts
- [ ] Claims reports
- [ ] Export claims data

**New Backend:**
- `/admin/claims/all`
- `/admin/claims/approve/:id`

**New Pages:**
- `ClaimsManagementPage.tsx`
- `ClaimsReportsPage.tsx`

---

### 🟢 **PHASE 8: Admin - Organization Management** (Priority: MEDIUM)

#### 8.1 Department/Designation/Grade Management
- [x] Seed initial data (done)
- [ ] Add new department
- [ ] Edit/delete department
- [ ] Add new designation
- [ ] Edit/delete designation
- [ ] Add new grade
- [ ] Edit/delete grade
- [ ] Assign departments to employees

**New Pages:**
- `DepartmentManagementPage.tsx`
- `DesignationManagementPage.tsx`
- `GradeManagementPage.tsx`

---

### 🔵 **PHASE 9: Admin - Reports & Analytics** (Priority: LOW)

#### 9.1 Reports Dashboard
- [ ] Attendance summary reports
- [ ] Leave summary reports
- [ ] Payroll summary reports
- [ ] Employee demographics
- [ ] Department-wise analytics
- [ ] Export to Excel/PDF

**New Pages:**
- `ReportsPage.tsx`
- `AnalyticsDashboardPage.tsx`

---

### 🔵 **PHASE 10: System Configuration** (Priority: LOW)

#### 10.1 Settings & Configuration
- [ ] Holiday calendar management
- [ ] Leave policies configuration
- [ ] Attendance rules
- [ ] Email templates
- [ ] System preferences
- [ ] Notification settings

**New Pages:**
- `HolidayManagementPage.tsx`
- `SystemSettingsPage.tsx`
- `EmailTemplatesPage.tsx`

---

## Implementation Priority & Order

### 🚀 **SPRINT 1: Authentication (Week 1)**
**Goal:** Enable employee login and password management

1. Auto-create User when Employee is created
2. Email-based login
3. Forced password change page
4. Admin reset password feature
5. Update login page and auth flow

**Outcome:** Employees can log in with email + "Employee@123" and must change password

---

### 🚀 **SPRINT 2: Employee Dashboard (Week 2)**
**Goal:** Basic employee portal with navigation

1. Employee dashboard layout
2. Role-based navigation menu
3. Quick stats cards
4. Permission-based route protection

**Outcome:** Employees see their own dashboard, admins see admin dashboard

---

### 🚀 **SPRINT 3: Attendance Module (Week 3)**
**Goal:** Complete attendance functionality for employees and admins

**Employee:**
1. View my attendance calendar
2. Request attendance correction

**Admin:**
3. View all attendance
4. Approve/reject correction requests
5. Manual attendance marking

**Outcome:** Full attendance cycle working

---

### 🚀 **SPRINT 4: Leave Module (Week 4)**
**Goal:** Complete leave management system

**Employee:**
1. Apply for leave
2. View leave balance
3. View leave history

**Admin:**
4. View all leave requests
5. Approve/reject leave
6. Configure leave types

**Outcome:** Full leave management system

---

### 🚀 **SPRINT 5: Payroll Module (Week 5)**
**Goal:** Payroll viewing and basic generation

**Employee:**
1. View payslips
2. Download payslip PDF
3. View salary structure

**Admin:**
4. Generate payslips
5. Configure salary components

**Outcome:** Employees can view payslips, admin can generate them

---

### 🚀 **SPRINT 6: Profile & Claims (Week 6)**
**Goal:** Profile management and expense claims

**Employee:**
1. View/edit profile
2. Upload documents
3. Submit claims

**Admin:**
4. Approve/reject claims
5. View all claims

**Outcome:** Full profile and claims system

---

### 🚀 **SPRINT 7: Admin Tools (Week 7)**
**Goal:** Complete admin management features

1. Edit/delete employees
2. Department/Designation/Grade management
3. User management
4. Bulk operations

**Outcome:** Admin has full control over system

---

### 🚀 **SPRINT 8: Reports & Polish (Week 8)**
**Goal:** Reports and final touches

1. Attendance reports
2. Leave reports
3. Payroll reports
4. Notifications system
5. UI/UX improvements

**Outcome:** Complete HRMS system ready for production

---

## Database Models Summary

### New Models Needed

**Attendance**
```javascript
{
  employee: ObjectId,
  date: Date,
  checkIn: Date,
  checkOut: Date,
  status: enum,
  correctionRequested: Boolean
}
```

**Leave**
```javascript
{
  employee: ObjectId,
  leaveType: String,
  startDate: Date,
  endDate: Date,
  status: enum,
  approvedBy: ObjectId
}
```

**Payroll**
```javascript
{
  employee: ObjectId,
  month: Number,
  year: Number,
  basicSalary: Number,
  allowances: Object,
  deductions: Object,
  netSalary: Number
}
```

**Claims**
```javascript
{
  employee: ObjectId,
  claimType: enum,
  amount: Number,
  receipts: [String],
  status: enum
}
```

**Notifications**
```javascript
{
  user: ObjectId,
  type: String,
  message: String,
  isRead: Boolean
}
```

---

## Next Steps - WHAT TO START NOW?

**Immediate Priority: SPRINT 1 - Authentication**

This will:
✅ Allow employees to log in  
✅ Force password change  
✅ Enable role-based access  
✅ Set foundation for all other features

**After Sprint 1 works, we proceed sprint by sprint.**
