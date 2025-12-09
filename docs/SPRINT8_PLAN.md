# Sprint 8: Notifications & Alerts - Implementation Plan

**Status:** READY TO START  
**Estimated Duration:** 1–2 days  
**Priority:** MEDIUM (P1 – Should Have)  
**Start Date:** TBD  
**Target Completion:** TBD

---

## 📋 Overview

Sprint 8 introduces a simple but robust **in-app notification system** that keeps employees and admins informed about important events in the HRMS such as claim decisions, leave approvals/rejections, and payroll processing.

This sprint is purely **in-app UI + backend API** – no email/SMS delivery yet (we will only add a stub/adapter for future channels).

---

## 🎯 Goals

### Primary Goals
- Provide a **Notification Center page** where users can see all their notifications.
- Add a **header bell icon** with an unread count badge.
- Trigger notifications for:
  - Claim **approved / rejected / marked as paid**
  - Leave **approved / rejected**
  - (Stub) Payroll release / payslip availability
- Ensure notifications are:
  - **User-scoped** (each user only sees their own)
  - **Markable as read** (single + mark-all)
  - **Linked** to relevant entities (claims, leaves, payroll) for deep navigation.

### Success Criteria
- [ ] Users can open `/notifications` and see their notifications.
- [ ] Unread notifications are clearly distinguished and can be marked as read.
- [ ] Bell icon in the navbar shows an accurate unread count.
- [ ] Claim and Leave actions generate notifications for the correct employee user.
- [ ] Notification APIs are secure and scoped to `req.user._id`.

---

## 📊 Sprint Breakdown

### Phase 1: Backend Core (Model + Routes + Helpers) – 3–4 hours
Foundation for notifications data and APIs.

### Phase 2: Backend Triggers (Claims, Leave, Payroll Stub) – 2–3 hours
Wire existing flows to emit notifications.

### Phase 3: Frontend Core (Service + Types + Page) – 3–4 hours
Notification service and Notification Center page.

### Phase 4: Frontend Integration (Navbar Bell + Navigation) – 1–2 hours
Unread count badge and UX wiring.

### Phase 5: Testing & Polish – 1–2 hours
E2E flow checks and security validation.

**Total Estimated Time:** 10–15 hours (1–2 days)

---

## 🔧 Phase 1: Backend Core – Model, Routes, Helpers

### Task 1.1: Notification Model
**File:** `HRMS-backend/src/models/Notification.js` (NEW)  
**Time:** 45–60 minutes

**Schema:**
```javascript
{
  user: ObjectId (ref: User, required),
  type: {
    type: String,
    enum: ['CLAIM', 'LEAVE', 'ATTENDANCE', 'PAYROLL', 'SYSTEM'],
    required: true
  },
  title: { type: String, required: true, trim: true },
  message: { type: String, required: true, trim: true },
  entityType: {
    type: String,
    enum: ['CLAIM', 'LEAVE', 'ATTENDANCE', 'PAYROLL', 'NONE'],
    default: 'NONE'
  },
  entityId: { type: String, default: null },
  isRead: { type: Boolean, default: false, index: true },
  readAt: { type: Date, default: null }
}
```

**Indexes / Options:**
- Index on `{ user: 1, isRead: 1, createdAt: -1 }` for fast lookups.
- Use `{ timestamps: true }` so we get `createdAt` and `updatedAt`.

**Acceptance Criteria:**
- [ ] Model file created using existing Mongoose patterns.
- [ ] Proper enums and defaults defined.
- [ ] Helpful indexes created for common queries (user + isRead + createdAt).

---

### Task 1.2: Notification Controller & Routes

**Files:**
- `HRMS-backend/src/controllers/notification.controller.js` (NEW)
- `HRMS-backend/src/routes/notification.routes.js` (NEW)

**Time:** 1.5–2 hours

**Routes (mounted under `/api/notifications`):**
- `GET /api/notifications`
  - Query params: `status=unread|all`, `type`, `page`, `limit`
  - Always scoped to `req.user._id`
  - Sorted by `createdAt` desc

- `GET /api/notifications/unread-count`
  - Returns `{ success: true, data: { unreadCount } }` for `req.user._id`

- `POST /api/notifications/:id/read`
  - Marks a single notification as read if it belongs to the current user

- `POST /api/notifications/mark-all-read`
  - Marks all notifications for `req.user._id` as read

**Security Rules:**
- All routes:
  - Use existing `authenticate` middleware.
  - All queries filter by `user: req.user._id`.
  - Mutations (`read`, `mark-all-read`) never affect other users’ records.

**Acceptance Criteria:**
- [ ] All routes implemented and mounted under `/api/notifications`.
- [ ] Pagination supported via `page` + `limit` with sensible defaults.
- [ ] Security verified: users cannot read or modify other users’ notifications.

---

### Task 1.3: Notification Helper & Channel Adapter (Stub)

**Files (NEW):**
- `HRMS-backend/src/utils/notification.helper.js`
- `HRMS-backend/src/utils/notificationChannelAdapter.js`

**Time:** 45–60 minutes

**Helper Responsibilities:**
- `createNotificationForUser(userId, payload)`
  - Creates a `Notification` document with the given data.
  - Catches and logs errors but **never breaks** the main request flow.
- Optional convenience wrappers:
  - `notifyClaimStatusChange(userId, claim, action)`
  - `notifyLeaveStatusChange(userId, leave, action)`

**Channel Adapter Stub:**
- `notificationChannelAdapter.sendEmailNotification(...)`
- `notificationChannelAdapter.sendPushNotification(...)`
- For now, these:
  - Are **no-op** implementations.
  - Run inside `try/catch` blocks in the helper so they never throw.

**Acceptance Criteria:**
- [ ] Helper exists and can be safely called from controllers.
- [ ] Channel adapter functions exist as stubs and don’t affect behavior.

---

## 👇 Phase 2: Backend Triggers – Claims, Leave, Payroll

### Task 2.1: Claim Notifications

**File:** `HRMS-backend/src/controllers/claim.controller.js`  
**Time:** 1–1.5 hours

**Triggers:**
- After **approve**:
  - Create a notification for the claim’s employee user with:
    - `type: 'CLAIM'`, `entityType: 'CLAIM'`, `entityId: claim._id`
    - Contextual title/message (e.g., “Your claim has been approved”).
- After **reject**:
  - Similar notification with a rejection message.
- After **mark-paid**:
  - Notification about payment completion, referencing payment details if available.

**User Resolution:**
- Prefer using `claim.user` as the target.
- If needed, map `claim.employee` → `User` via existing relations.

**Acceptance Criteria:**
- [ ] Claim approve/reject/paid flows create exactly one notification each for the correct user.
- [ ] Existing responses from claim APIs are unchanged (notifications are side effects only).

---

### Task 2.2: Leave Notifications

**File:** `HRMS-backend/src/controllers/leave.controller.js`  
**Time:** 1–1.5 hours

**Trigger Point:**
- After `updateLeaveStatus` successfully updates a leave to **approved** or **rejected**:
  - Create a notification for the leave’s employee user with:
    - `type: 'LEAVE'`, `entityType: 'LEAVE'`, `entityId: leave._id`
    - Title/message indicating approval or rejection and including dates.

**Acceptance Criteria:**
- [ ] Approving a leave generates a notification for the employee.
- [ ] Rejecting a leave generates a notification for the employee.
- [ ] No notifications for intermediate or invalid states.

---

### Task 2.3: Payroll Notifications (Stub)

**File:** `HRMS-backend/src/controllers/payroll.controller.js`  
**Time:** 30–45 minutes

**Behavior:**
- After `processPayroll` successfully processes payrolls:
  - For each processed employee, optionally create a notification like:
    - `type: 'PAYROLL'`, `entityType: 'PAYROLL'`, `entityId: payroll._id`
    - “Your payslip for {month} {year} is now available.”
- If user-mapping is non-trivial, keep **minimal or commented stub** and document assumptions.

**Acceptance Criteria:**
- [ ] Notification creation is behind a safe helper; any errors are logged but not fatal.
- [ ] Implementation can be toggled or adjusted later without breaking payroll.

---

## 🖥️ Phase 3: Frontend Core – Service, Types, Notification Center

### Task 3.1: Notification Types

**File:** `HRMS-frontend/src/types/notification.types.ts` (NEW)  
**Time:** 15–30 minutes

**Types:**
- `NotificationType = 'CLAIM' | 'LEAVE' | 'ATTENDANCE' | 'PAYROLL' | 'SYSTEM'`
- `NotificationEntityType = 'CLAIM' | 'LEAVE' | 'ATTENDANCE' | 'PAYROLL' | 'NONE'`
- `NotificationStatusFilter = 'unread' | 'all'`
- `Notification` interface mirroring backend fields (`_id`, `user`, `type`, `title`, `message`, `entityType`, `entityId`, `isRead`, `readAt`, `createdAt`, `updatedAt`).

**Acceptance Criteria:**
- [ ] Types compile correctly and are reused across service and page components.

---

### Task 3.2: Notification Service

**File:** `HRMS-frontend/src/services/notification.service.ts` (NEW)  
**Time:** 30–45 minutes

**Functions:**
- `getNotifications(params?: { status?: 'unread' | 'all'; type?: string; page?: number; limit?: number })`
- `getUnreadCount()`
- `markRead(id: string)`
- `markAllRead()`

These should call:
- `GET /api/notifications`
- `GET /api/notifications/unread-count`
- `POST /api/notifications/:id/read`
- `POST /api/notifications/mark-all-read`

**Acceptance Criteria:**
- [ ] All API functions implemented and return typed responses.
- [ ] Error handling consistent with other services (e.g., claimService).

---

### Task 3.3: Notification Center Page

**File:** `HRMS-frontend/src/pages/notifications/NotificationCenterPage.tsx` (NEW)  
**Time:** 2–3 hours

**Features:**
- List of notifications for the current user.
- Filters:
  - Status: Unread / All.
  - Type (optional dropdown: All / Claim / Leave / Payroll / System).
- Display:
  - Title
  - Message
  - Relative timestamp (e.g., “2 hours ago” or formatted date)
  - Read vs unread styling.
- Actions:
  - Click a notification:
    - Marks it as read.
    - If `entityType` + `entityId` exist, navigates:
      - `CLAIM` → Claim detail or list with focus (existing claims pages).
      - `LEAVE` → My Leave or admin leave view (MVP: go to My Leave / Leave Admin).
      - `PAYROLL` → My Payslips.
  - “Mark all as read” button.

**Acceptance Criteria:**
- [ ] Page route `/notifications` added and protected by `ProtectedRoute`.
- [ ] Notifications render correctly with status + type filters.
- [ ] Click behavior marks as read and navigates appropriately.

---

## 🧭 Phase 4: Frontend Integration – Routes & Navbar Bell

### Task 4.1: Routes & Navigation

**Files:**
- `HRMS-frontend/src/constants/routes.ts`
- `HRMS-frontend/src/routes/AppRouter.tsx`

**Changes:**
- Add `ROUTES.NOTIFICATIONS = '/notifications'`.
- Add route:
  - `/notifications` → `NotificationCenterPage` wrapped in `ProtectedRoute`.
- Optionally add sidebar or quick-access link later (MVP: reachable via header bell).

**Acceptance Criteria:**
- [ ] Navigating to `/notifications` shows the Notification Center for any logged-in user.

---

### Task 4.2: Header Bell Icon Integration

**File:** `HRMS-frontend/src/layouts/Navbar.tsx`  
**Time:** 1–2 hours

**Behavior:**
- Replace static red dot with real unread count badge from `getUnreadCount()`.
- On click:
  - Navigate to `/notifications` (simple & reliable), or
  - Optionally show a small dropdown with latest 5 notifications and a “View all” link.
- Refresh strategy:
  - Fetch unread count on navbar mount.
  - Optionally poll every 30–60 seconds.
  - Update count after `markRead` / `markAllRead`.

**Acceptance Criteria:**
- [ ] Bell icon shows real unread count (or hides badge when 0).
- [ ] Clicking bell takes user to Notification Center (at minimum).

---

## 🧪 Phase 5: Testing & Validation

### Task 5.1: Backend Tests / Scenarios

- [ ] When a claim is **approved**, employee user receives a `CLAIM` notification.
- [ ] When a claim is **rejected**, employee user receives a rejection notification.
- [ ] When a claim is **marked as paid**, employee user is notified.
- [ ] When a leave is **approved/rejected**, employee user gets the appropriate `LEAVE` notification.
- [ ] `GET /api/notifications` only returns notifications for `req.user._id`.
- [ ] `POST /api/notifications/:id/read` and `/mark-all-read` cannot affect other users’ notifications.

### Task 5.2: Frontend UX Tests

- [ ] Notification Center loads notifications with correct filters.
- [ ] Unread notifications visually differ from read ones.
- [ ] Marking a notification as read updates both the list and the header badge.
- [ ] “Mark all as read” sets unread count to 0 and updates list states.
- [ ] Clicking a claim/leave/payroll notification navigates to the appropriate page.

---

## 📚 Related Documentation

- **[SPRINT_ROADMAP.md](./SPRINT_ROADMAP.md)** – Overall roadmap and dependencies.
- **[SPRINT7_PLAN.md](./SPRINT7_PLAN.md)** – Previous sprint (Claims) implementation details.
- **[SPRINT_STATUS.md](./SPRINT_STATUS.md)** – High-level sprint status.
- **[SPRINT_SUMMARY.md](./SPRINT_SUMMARY.md)** – Summary of completed and upcoming sprints.

---

**Last Updated:** [Sprint 8 Plan – Generated via Cursor AI]  
**Status:** Ready to Start (Implementation in progress next)


