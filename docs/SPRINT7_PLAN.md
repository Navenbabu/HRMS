# Sprint 7: Claims & Reimbursements - Implementation Plan

**Status:** READY TO START  
**Estimated Duration:** 2-3 days  
**Priority:** MEDIUM (P1 - Should Have)  
**Start Date:** TBD  
**Target Completion:** TBD

---

## 📋 Overview

Sprint 7 focuses on implementing a complete expense claims and reimbursement system. Employees can submit expense claims with receipts, and managers/admins can approve/reject them with payment tracking.

---

## 🎯 Goals

### Primary Goals
- Enable employees to submit expense claims
- Support multiple claim categories (travel, food, medical, etc.)
- Implement claim approval workflow
- Track claim status and payment
- Admin claim management dashboard
- Update dashboard with claims data

### Success Criteria
- Employees can submit claims with receipts
- Managers can approve/reject claims
- Payment status can be tracked
- Dashboard shows claims statistics
- All claim data is properly stored and audited

---

## 📊 Sprint Breakdown

### Phase 1: Backend Models & APIs - 4-6 hours
**Foundation for claims system**

### Phase 2: Frontend Claim Submission - 3-4 hours
**Employee-facing features**

### Phase 3: Frontend Claim Management - 3-4 hours
**Admin/Manager features**

### Phase 4: Dashboard Integration - 1-2 hours
**Update dashboard with claims data**

### Phase 5: Testing & Polish - 2-3 hours
**End-to-end testing**

**Total Estimated Time:** 13-19 hours (2-3 days)

---

## 🔧 Phase 1: Backend Models & APIs

### Task 1.1: Create Claim Model
**File:** `HRMS-backend/src/models/Claim.js` (NEW)  
**Time:** 45 minutes

**Schema:**
```javascript
{
  employee: ObjectId (ref: Employee),
  user: ObjectId (ref: User),
  claimNumber: String (auto-generated, unique),
  category: String (enum: ['travel', 'food', 'medical', 'accommodation', 'other']),
  title: String (required),
  description: String,
  amount: Number (required),
  currency: String (default: 'INR'),
  claimDate: Date (required),
  receipts: [{
    fileName: String,
    fileUrl: String,
    fileSize: Number,
    mimeType: String
  }],
  status: String (enum: ['draft', 'submitted', 'approved', 'rejected', 'paid'], default: 'draft'),
  submittedDate: Date,
  approvedBy: ObjectId (ref: User),
  approvedDate: Date,
  rejectedBy: ObjectId (ref: User),
  rejectedDate: Date,
  rejectionReason: String,
  paidDate: Date,
  paymentReference: String,
  remarks: String,
  isDeleted: Boolean (default: false)
}
```

**Acceptance Criteria:**
- [ ] Claim model created
- [ ] All fields defined
- [ ] Proper indexes (employee, status, claimDate)
- [ ] Auto-generate claimNumber

---

### Task 1.2: Create ClaimCategory Model (Optional)
**File:** `HRMS-backend/src/models/ClaimCategory.js` (NEW)  
**Time:** 30 minutes

**Note:** Can be simple enum or full model for future flexibility

**Schema:**
```javascript
{
  name: String (unique, required),
  code: String (unique, uppercase),
  description: String,
  maxAmount: Number (optional monthly limit),
  requiresReceipt: Boolean (default: true),
  isActive: Boolean (default: true)
}
```

**Acceptance Criteria:**
- [ ] Category model created (or use enum)
- [ ] Default categories seeded

---

### Task 1.3: Create Claim Controller
**File:** `HRMS-backend/src/controllers/claim.controller.js` (NEW)  
**Time:** 2 hours

**Endpoints:**
1. `GET /api/claims` - Get claims (filtered by employee for employees, all for admin)
2. `GET /api/claims/:id` - Get claim by ID
3. `POST /api/claims` - Create/submit claim
4. `PUT /api/claims/:id` - Update claim (draft only)
5. `PUT /api/claims/:id/submit` - Submit claim for approval
6. `PUT /api/claims/:id/approve` - Approve claim (manager/admin)
7. `PUT /api/claims/:id/reject` - Reject claim (manager/admin)
8. `PUT /api/claims/:id/mark-paid` - Mark as paid (admin)
9. `DELETE /api/claims/:id` - Delete claim (soft delete)

**Acceptance Criteria:**
- [ ] All endpoints implemented
- [ ] Proper authorization checks
- [ ] Validation for amounts, dates
- [ ] Receipt handling

---

### Task 1.4: Create Claim Routes
**File:** `HRMS-backend/src/routes/claim.routes.js` (NEW)  
**Time:** 15 minutes

**Routes:**
```javascript
router.get('/', authenticate, getClaims);
router.get('/:id', authenticate, getClaimById);
router.post('/', authenticate, upload.array('receipts', 5), createClaim);
router.put('/:id', authenticate, updateClaim);
router.put('/:id/submit', authenticate, submitClaim);
router.put('/:id/approve', authenticate, authorize('manager', 'hr_admin', 'admin'), approveClaim);
router.put('/:id/reject', authenticate, authorize('manager', 'hr_admin', 'admin'), rejectClaim);
router.put('/:id/mark-paid', authenticate, authorize('hr_admin', 'admin'), markAsPaid);
router.delete('/:id', authenticate, deleteClaim);
```

**Acceptance Criteria:**
- [ ] All routes defined
- [ ] Authentication middleware
- [ ] Role-based authorization
- [ ] File upload middleware

---

## 👤 Phase 2: Frontend Claim Submission

### Task 2.1: Create Claim Service
**File:** `HRMS-frontend/src/services/claim.service.ts` (NEW)  
**Time:** 30 minutes

**Functions:**
- `getMyClaims()`
- `getClaimById(id)`
- `createClaim(data, files)`
- `updateClaim(id, data)`
- `submitClaim(id)`
- `deleteClaim(id)`

**Acceptance Criteria:**
- [ ] All API calls implemented
- [ ] File upload handling
- [ ] Error handling

---

### Task 2.2: Create Claim Types
**File:** `HRMS-frontend/src/types/claim.types.ts` (NEW)  
**Time:** 15 minutes

**Types:**
- `ClaimStatus`
- `ClaimCategory`
- `Claim`
- `ClaimReceipt`

**Acceptance Criteria:**
- [ ] All types defined
- [ ] TypeScript types correct

---

### Task 2.3: Create My Claims Page
**File:** `HRMS-frontend/src/pages/claims/MyClaimsPage.tsx` (NEW)  
**Time:** 2 hours

**Features:**
- List all employee's claims
- Filter by status (Draft, Submitted, Approved, Rejected, Paid)
- Create new claim button
- View claim details
- Edit draft claims
- Delete draft claims

**Acceptance Criteria:**
- [ ] Claims list displays
- [ ] Filtering works
- [ ] Create button works
- [ ] View/edit/delete works

---

### Task 2.4: Create Claim Form Page
**File:** `HRMS-frontend/src/pages/claims/ClaimFormPage.tsx` (NEW)  
**Time:** 2 hours

**Features:**
- Claim category selection
- Title and description
- Amount input
- Claim date picker
- Receipt upload (multiple files)
- Save as draft
- Submit for approval
- Form validation

**Acceptance Criteria:**
- [ ] Form validation works
- [ ] File upload works
- [ ] Save draft works
- [ ] Submit works
- [ ] Error handling

---

## 👨‍💼 Phase 3: Frontend Claim Management

### Task 3.1: Create Claim Approval Page
**File:** `HRMS-frontend/src/pages/claims/ClaimApprovalPage.tsx` (NEW)  
**Time:** 2 hours

**Features:**
- List all pending claims
- Filter by employee, category, amount range
- View claim details with receipts
- Approve/reject actions
- Add remarks
- Bulk actions (optional)

**Acceptance Criteria:**
- [ ] Pending claims list
- [ ] Filtering works
- [ ] Approve/reject works
- [ ] Remarks can be added

---

### Task 3.2: Create Claim Admin Page
**File:** `HRMS-frontend/src/pages/claims/ClaimAdminPage.tsx` (NEW)  
**Time:** 1.5 hours

**Features:**
- All claims view (admin)
- Advanced filtering
- Mark as paid functionality
- Payment reference tracking
- Export to CSV (optional)
- Statistics dashboard

**Acceptance Criteria:**
- [ ] All claims displayed
- [ ] Mark as paid works
- [ ] Statistics calculated
- [ ] Export works (if implemented)

---

### Task 3.3: Add Claim Routes
**File:** `HRMS-frontend/src/routes/AppRouter.tsx`  
**Time:** 15 minutes

**Routes:**
- `/claims/my-claims` - Employee's claims
- `/claims/new` - Create new claim
- `/claims/:id` - View claim
- `/claims/approvals` - Approval page (manager/admin)
- `/claims/admin` - Admin page

**Acceptance Criteria:**
- [ ] All routes added
- [ ] Protected routes work
- [ ] Navigation accessible

---

## 📊 Phase 4: Dashboard Integration

### Task 4.1: Update Dashboard API
**File:** `HRMS-backend/src/app.js` or `dashboard.controller.js`  
**Time:** 30 minutes

**Changes:**
- Replace dummy claims data with real data
- Calculate pending/approved/rejected counts
- Add claims to employee dashboard

**Acceptance Criteria:**
- [ ] Real claims data in dashboard
- [ ] Statistics accurate

---

### Task 4.2: Update Dashboard UI
**File:** `HRMS-frontend/src/pages/dashboard/EmployeeDashboardPage.tsx`  
**Time:** 30 minutes

**Changes:**
- Update claims stat card with real data
- Add link to claims page
- Show recent claims

**Acceptance Criteria:**
- [ ] Real data displayed
- [ ] Links work

---

## 🧪 Phase 5: Testing & Polish

### Task 5.1: Test Claim Submission
**Time:** 30 minutes

**Test Cases:**
- [ ] Create draft claim
- [ ] Submit claim
- [ ] Upload receipts
- [ ] Edit draft
- [ ] Delete draft

---

### Task 5.2: Test Claim Approval
**Time:** 30 minutes

**Test Cases:**
- [ ] View pending claims
- [ ] Approve claim
- [ ] Reject claim with reason
- [ ] Mark as paid

---

### Task 5.3: Integration Testing
**Time:** 30 minutes

**Test Scenarios:**
- [ ] Submit claim → Manager approves → Admin marks paid
- [ ] Submit claim → Manager rejects → Employee sees rejection
- [ ] Dashboard shows correct claims data

---

## 📝 Database Changes

### New Models
1. **Claim** - Main claim model
2. **ClaimCategory** (optional) - Category management

### Model Relationships
- Claim → Employee (required)
- Claim → User (submitter)
- Claim → User (approver/rejecter)

---

## 🎯 Success Criteria

- [ ] Employees can submit claims with receipts
- [ ] Managers can approve/reject claims
- [ ] Payment tracking works
- [ ] Dashboard shows real claims data
- [ ] All workflows tested

---

## 📚 Related Documentation

- **[SPRINT_ROADMAP.md](./SPRINT_ROADMAP.md)** - Overall project roadmap
- **[SPRINT6_COMPLETION.md](./SPRINT6_COMPLETION.md)** - Previous sprint completion

---

**Last Updated:** [Date]  
**Status:** Ready to Start  
**Next Sprint:** Sprint 8 (Notifications & Alerts)




