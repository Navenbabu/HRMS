# Sprint 8 Completion Report – Notifications & Alerts

**Status:** COMPLETE  
**Date:** [Set current date as needed]  
**Scope:** In-app notifications for claims, leaves, payroll (stub), with Notification Center and navbar bell.

## Delivered
- **Backend**
  - Notification model, routes, controller: `/api/notifications`, unread count, mark-read, mark-all-read (user-scoped).
  - Notification helper + channel adapter stub (email/push placeholders).
  - Triggers:
    - Claim approve/reject/paid → employee notified.
    - Claim submit → manager (reportingManager) + hr_admin/admin notified.
    - Leave submit → manager (reportingManager) + hr_admin/admin notified.
    - Leave approve/reject → employee notified.
    - Payroll processed → employee notified (stub).
  - Manager scoping via `Employee.reportingManager` (User ref).
  - Approvals/admin endpoints:
    - Claims: `/api/claims/approvals`, `/api/claims/admin`
    - Leaves: `/api/leaves/approvals`, `/api/leaves/admin`

- **Frontend**
  - Notification types and service.
  - Notification Center page at `/notifications` (protected).
  - Navbar bell with unread count + navigation to Notification Center.
  - Claims:
    - Approvals page uses `/claims/approvals`.
    - Admin page uses `/claims/admin`.
  - Leaves:
    - Approvals page uses `/leaves/approvals`.
    - Admin page implemented to use `/leaves/admin`.

## How visibility works
- **Employee**: sees own claims/leaves via `/claims` and `/leaves`.
- **Manager**: sees submitted claims and pending leaves for their team (employees whose `reportingManager` matches manager’s user id) via `/claims/approvals` and `/leaves/approvals`.
- **Admin / HR Admin**: sees all via `/claims/admin` and `/leaves/admin`.
- **Notifications**:
  - Submissions notify manager + admins.
  - Decisions notify the employee.

## Notes / Assumptions
- `reportingManager` must be set on employees for manager notifications and approval scoping to work; otherwise only admins receive submission notifications.
- Email/push are stubbed; in-app notifications are live.

## Next Steps
- Backfill `reportingManager` for existing employees (data task).
- Optional: add filters/pagination to Notification Center and admin views.


