# Sprint 4: Leave Management

## Goal
Implement a comprehensive Leave Management system allowing employees to apply for leaves, track balances, and managers to approve/reject requests.

## Features
1. **Leave Types**: Casual, Sick, Earned, Maternity, Paternity, Unpaid.
2. **Leave Balances**: Track total, used, and remaining leaves per type for each employee per year.
3. **Leave Application**: Employees can apply for leave with dates, reason, and optional attachments.
4. **Approval Workflow**: Managers/Admins can approve or reject leave applications.
5. **Dashboard**: View leave balance and recent history.

## Architecture

### Backend
- **Models**:
    - `Leave`: Stores individual leave requests.
    - `LeaveBalance`: Stores leave quotas for employees.
- **Routes**: `/api/leaves`
- **Controllers**: `leave.controller.js`

### Frontend
- **Pages**:
    - `MyLeaves`: Employee view for applying and history.
    - `LeaveApprovals`: Manager view for pending requests.
- **Components**:
    - `LeaveBalanceCard`
    - `ApplyLeaveModal`
    - `LeaveHistoryTable`

## Timeline
- **Day 1**: Models & Basic APIs (Apply, Get Balances).
- **Day 2**: Approval Logic & Advanced APIs.
- **Day 3**: Frontend Implementation.
