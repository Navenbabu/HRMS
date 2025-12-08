# 🚀 Next Session: Starting Sprint 4 (Leave Management)

**Current Status:** Sprint 1, 2, and 3 are COMPLETE. ✅
**Goal:** Begin **Sprint 4: Leave Management Module**.

---

## 📅 Immediate To-Do List (Start Here)

### 1. Initialize Sprint 4
- [ ] Create `sprint4_plan.md` in `docs/` folder.
- [ ] Define Leave Types (Sick, Casual, Earned, Unpaid).
- [ ] Define database schemas (`LeaveApplication`, `LeaveBalance`, `Holiday`).

### 2. Backend Implementation (Target: Phase 1)
- [ ] Create **Leave Models** (`src/models/Leave.js`, `Holiday.js`).
- [ ] Create **Leave Controller** (`leave.controller.js`).
- [ ] Create API Endpoints:
  - `POST /api/leave/apply` (Apply for leave)
  - `GET /api/leave/my-leaves` (View history)
  - `GET /api/leave/balances` (Check remaining days)

### 3. Frontend Implementation (Target: Phase 2)
- [ ] Create **Sidebar Link** for "Leave Management".
- [ ] Create **Apply Leave Page** (`LeaveApplicationPage.tsx`).
- [ ] Create **My Leaves Page** (`MyLeavePage.tsx`).

---

## 💡 Context for AI Assistant
*When you start your next chat, paste this summary:*

> "We have finished Sprint 3 (Attendance). The system has working Authentication, Dashboard (with real data), and Attendance (Check-in/out, Team View, Smart Calculations).
> 
> **Today's Goal:** Start **Sprint 4: Leave Management**.
> Please initialize the `sprint4_plan.md` and let's build the backend models for Leave Applications and Balances."

---

## 🛠️ Quick Command for Next Session
Run these commands to start the servers immediately:
```bash
# Terminal 1 (Backend)
cd HRMS-backend
npm run dev

# Terminal 2 (Frontend)
cd HRMS-frontend
npm run dev
```
