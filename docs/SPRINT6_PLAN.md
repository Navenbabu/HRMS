# Sprint 6: Employee Profile & Documents + Organization Master Data Fix

**Status:** READY TO START  
**Estimated Duration:** 2-3 days  
**Priority:** MEDIUM (P1 - Should Have)  
**Start Date:** TBD  
**Target Completion:** TBD

---

## 📋 Overview

Sprint 6 has two main components:

1. **Core Sprint 6 Features:** Employee Profile & Documents (Employee Self-Service)
2. **Prerequisite Fix:** Complete Organization Master Data & Auto-Mapping (Critical Infrastructure)

The prerequisite fix ensures employee creation works correctly for all departments before we build profile features.

---

## 🎯 Goals

### Primary Goals
- ✅ Enable employees to view and edit their own profile
- ✅ Allow document upload (Aadhaar, PAN, certificates)
- ✅ Admin document verification system
- ✅ Fix organization master data inconsistencies
- ✅ Ensure employee creation works for all 30 departments

### Success Criteria
- Employees can view/edit their profile without admin help
- All 30 departments have proper designations
- Employee creation works seamlessly for any department
- Payroll calculations work correctly with proper grade mappings
- Document upload and verification workflow is complete

---

## 📊 Sprint Breakdown

### Phase 1: Organization Master Data Fix (Prerequisite) - 4-6 hours
**Why First:** Must fix employee creation before testing profile features

### Phase 2: Employee Profile Features - 6-8 hours
**Core Sprint 6 functionality**

### Phase 3: Document Management - 4-6 hours
**Document upload and verification**

### Phase 4: Testing & Integration - 2-3 hours
**End-to-end testing**

**Total Estimated Time:** 16-23 hours (2-3 days)

---

## 🔧 Phase 1: Organization Master Data Fix (Prerequisite)

### Problem Statement
- Only 11 departments seeded (need 30)
- Some departments have no designations → Employee creation fails
- Incomplete pay matrix (missing some levels)
- Missing designation template for Finance department
- Employee creation form shows empty designation dropdown for incomplete departments

### Solution
Complete the organization master data with all departments, designations, and pay levels.

---

### Task 1.1: Update Department Model
**File:** `HRMS-backend/src/models/Department.js`  
**Time:** 15 minutes

**Changes:**
- Add `designationTemplate` field to track which template each department uses
- This enables auto-mapping logic

**Implementation:**
```javascript
designationTemplate: {
  type: String,
  enum: ['ADMIN_CORE', 'ADMIN_CORE_WITH_ACCOUNTS_OFFICER', 'TECH_CORE'],
  default: 'ADMIN_CORE'
}
```

**Acceptance Criteria:**
- [ ] Department model has `designationTemplate` field
- [ ] Field is optional (backward compatible)
- [ ] Enum values match template names

---

### Task 1.2: Update Pay Matrix Master
**File:** `HRMS-backend/src/utils/seed_govt_masters.js`  
**Time:** 30 minutes

**Changes:**
- Add all missing pay levels (ensure Level 14 is correct)
- Verify all salary ranges match 7th Pay Commission

**Complete Pay Matrix:**
```javascript
const PAY_MATRIX = [
  { code: "L1", name: "Level 1", group: "C", level: 1, minSalary: 18000, maxSalary: 56900 },
  { code: "L2", name: "Level 2", group: "C", level: 2, minSalary: 19900, maxSalary: 63200 },
  { code: "L4", name: "Level 4", group: "C", level: 4, minSalary: 25500, maxSalary: 81100 },
  { code: "L5", name: "Level 5", group: "C", level: 5, minSalary: 29200, maxSalary: 92300 },
  { code: "L6", name: "Level 6", group: "B", level: 6, minSalary: 35400, maxSalary: 112400 },
  { code: "L7", name: "Level 7", group: "B", level: 7, minSalary: 44900, maxSalary: 142400 },
  { code: "L8", name: "Level 8", group: "B", level: 8, minSalary: 47600, maxSalary: 151100 },
  { code: "L9", name: "Level 9", group: "B", level: 9, minSalary: 53100, maxSalary: 167800 },
  { code: "L10", name: "Level 10", group: "A", level: 10, minSalary: 56100, maxSalary: 177500 },
  { code: "L11", name: "Level 11", group: "A", level: 11, minSalary: 67700, maxSalary: 208700 },
  { code: "L12", name: "Level 12", group: "A", level: 12, minSalary: 78800, maxSalary: 209200 },
  { code: "L13", name: "Level 13", group: "A", level: 13, minSalary: 123100, maxSalary: 215900 },
  { code: "L14", name: "Level 14", group: "A", level: 14, minSalary: 144200, maxSalary: 218200 },
];
```

**Acceptance Criteria:**
- [ ] All 13 pay levels defined
- [ ] Level 14 is correct (not level 15)
- [ ] All salary ranges match 7th Pay Commission
- [ ] Group assignments are correct (A/B/C)

---

### Task 1.3: Add Complete Designation Templates
**File:** `HRMS-backend/src/utils/seed_govt_masters.js`  
**Time:** 45 minutes

**Changes:**
- Add `ADMIN_CORE_WITH_ACCOUNTS_OFFICER` template for Finance
- Ensure all templates are complete

**Templates:**
```javascript
const TEMPLATES = {
  ADMIN_CORE: [
    { code: "HOD", title: "Head of Department", levelCode: "L13", category: "Administrative" },
    { code: "US", title: "Under Secretary", levelCode: "L11", category: "Administrative" },
    { code: "SO", title: "Section Officer", levelCode: "L8", category: "Administrative" },
    { code: "SA", title: "Senior Assistant", levelCode: "L6", category: "Administrative" },
    { code: "JA", title: "Junior Assistant", levelCode: "L4", category: "Administrative" },
    { code: "SUP", title: "Supervisor", levelCode: "L6", category: "Support" },
    { code: "DRV", title: "Driver", levelCode: "L2", category: "Support" },
    { code: "MTS", title: "Multi Tasking Staff", levelCode: "L1", category: "Support" }
  ],
  ADMIN_CORE_WITH_ACCOUNTS_OFFICER: [
    // All ADMIN_CORE designations +
    { code: "AO", title: "Accounts Officer", levelCode: "L9", category: "Administrative" },
    // ... rest same as ADMIN_CORE
  ],
  TECH_CORE: [
    { code: "CE", title: "Chief Engineer", levelCode: "L14", category: "Technical" },
    { code: "SE", title: "Superintending Engineer", levelCode: "L13", category: "Technical" },
    { code: "EE", title: "Executive Engineer", levelCode: "L11", category: "Technical" },
    { code: "AE", title: "Assistant Engineer", levelCode: "L10", category: "Technical" },
    { code: "JE", title: "Junior Engineer", levelCode: "L6", category: "Technical" },
    { code: "SUP", title: "Supervisor", levelCode: "L6", category: "Support" },
    { code: "DRV", title: "Driver", levelCode: "L2", category: "Support" },
    { code: "MTS", title: "Multi Tasking Staff", levelCode: "L1", category: "Support" }
  ]
};
```

**Acceptance Criteria:**
- [ ] All 3 templates defined
- [ ] Finance template includes Accounts Officer
- [ ] All designations have correct level codes
- [ ] Categories are correct (Administrative/Technical/Support)

---

### Task 1.4: Add All 30 Departments
**File:** `HRMS-backend/src/utils/seed_govt_masters.js`  
**Time:** 1 hour

**Changes:**
- Replace 11 departments with complete 30 departments
- Map each department to correct template
- Update Department model to store template

**Complete Department List:**
```javascript
const DEPARTMENTS = [
  // Administrative (14 departments)
  { code: "GAD", name: "General Administration", type: "Administrative", template: "ADMIN_CORE" },
  { code: "EST", name: "Establishment", type: "Administrative", template: "ADMIN_CORE" },
  { code: "PER", name: "Personnel / HR", type: "Administrative", template: "ADMIN_CORE" },
  { code: "FIN", name: "Finance & Accounts", type: "Administrative", template: "ADMIN_CORE_WITH_ACCOUNTS_OFFICER" },
  { code: "LEG", name: "Legal / Compliance", type: "Administrative", template: "ADMIN_CORE" },
  { code: "SEC", name: "Secretariat", type: "Administrative", template: "ADMIN_CORE" },
  { code: "REV", name: "Revenue", type: "Administrative", template: "ADMIN_CORE" },
  { code: "PRO", name: "Procurement", type: "Administrative", template: "ADMIN_CORE" },
  { code: "TRG", name: "Training & Development", type: "Administrative", template: "ADMIN_CORE" },
  { code: "PPM", name: "Planning & Project Management", type: "Administrative", template: "ADMIN_CORE" },
  { code: "AUD", name: "Audit & Inspection", type: "Administrative", template: "ADMIN_CORE" },
  { code: "PRT", name: "Protocol", type: "Administrative", template: "ADMIN_CORE" },
  { code: "DMA", name: "Disaster Management", type: "Administrative", template: "ADMIN_CORE" },
  { code: "URB", name: "Urban Development", type: "Administrative", template: "ADMIN_CORE" },
  
  // Technical (9 departments)
  { code: "ITS", name: "IT & Systems", type: "Technical", template: "TECH_CORE" },
  { code: "ENG", name: "Engineering", type: "Technical", template: "TECH_CORE" },
  { code: "PWD", name: "Public Works", type: "Technical", template: "TECH_CORE" },
  { code: "ELE", name: "Electrical", type: "Technical", template: "TECH_CORE" },
  { code: "MEC", name: "Mechanical", type: "Technical", template: "TECH_CORE" },
  { code: "CIV", name: "Civil", type: "Technical", template: "TECH_CORE" },
  { code: "WRD", name: "Water Resources", type: "Technical", template: "TECH_CORE" },
  { code: "TRN", name: "Transport", type: "Technical", template: "TECH_CORE" },
  { code: "ENV", name: "Environment", type: "Technical", template: "TECH_CORE" },
  
  // Support Services (7 departments - use ADMIN_CORE template)
  { code: "HEA", name: "Health Services", type: "Support", template: "ADMIN_CORE" },
  { code: "EDU", name: "Education", type: "Support", template: "ADMIN_CORE" },
  { code: "AGR", name: "Agriculture", type: "Support", template: "ADMIN_CORE" },
  { code: "SOC", name: "Social Welfare", type: "Support", template: "ADMIN_CORE" },
  { code: "RUR", name: "Rural Development", type: "Support", template: "ADMIN_CORE" },
  { code: "STR", name: "Stores & Inventory", type: "Support", template: "ADMIN_CORE" },
  { code: "SCR", name: "Security", type: "Support", template: "ADMIN_CORE" },
  { code: "TOU", name: "Tourism", type: "Support", template: "ADMIN_CORE" },
  { code: "PUB", name: "Public Relations", type: "Support", template: "ADMIN_CORE" }
];
```

**Update Seed Logic:**
- Store `designationTemplate` in Department model
- Ensure all departments get designations from their template

**Acceptance Criteria:**
- [ ] All 30 departments defined
- [ ] Each department mapped to correct template
- [ ] Department type is correct (Administrative/Technical/Support)
- [ ] Finance uses `ADMIN_CORE_WITH_ACCOUNTS_OFFICER`
- [ ] All departments will have designations after seed

---

### Task 1.5: Update Seed Script Logic
**File:** `HRMS-backend/src/utils/seed_govt_masters.js`  
**Time:** 30 minutes

**Changes:**
- Update department creation to store `designationTemplate`
- Ensure designation creation uses template mapping correctly
- Add validation to prevent missing templates

**Key Updates:**
```javascript
// When creating departments
await Department.findOneAndUpdate(
  { code: dept.code },
  { 
    name: dept.name, 
    code: dept.code, 
    type: dept.type,
    designationTemplate: dept.template,  // NEW
    isActive: true 
  },
  { upsert: true, new: true }
);
```

**Acceptance Criteria:**
- [ ] Departments store `designationTemplate` field
- [ ] Designation creation uses template correctly
- [ ] Error handling for missing templates
- [ ] Seed script runs without errors

---

### Task 1.6: Fix Employee Creation Form
**File:** `HRMS-frontend/src/pages/employees/EmployeeCreatePage.tsx`  
**Time:** 45 minutes

**Changes:**
- Add helpful error message when no designations found
- Improve UX for empty designation dropdown
- Add validation before form submission

**Improvements:**
```typescript
// Show helpful message when no designations
{filteredDesignations.length === 0 && formData.department && (
  <Alert>
    <AlertDescription>
      No designations found for this department. Please contact admin to seed designations.
    </AlertDescription>
  </Alert>
)}
```

**Acceptance Criteria:**
- [ ] Clear error message when no designations
- [ ] Form validation prevents submission without designation
- [ ] Better UX for incomplete departments
- [ ] Helpful guidance for admins

---

### Task 1.7: Run Seed Script & Verify
**Time:** 30 minutes

**Steps:**
1. Run seed script: `node src/utils/seed_govt_masters.js`
2. Verify all 30 departments created
3. Verify all departments have designations
4. Verify all pay levels exist
5. Test employee creation for each department type

**Acceptance Criteria:**
- [ ] All 30 departments in database
- [ ] Each department has 8+ designations
- [ ] All 13 pay levels exist
- [ ] Employee creation works for all departments
- [ ] No empty designation dropdowns

---

## 👤 Phase 2: Employee Profile Features

### Task 2.1: Create Profile API Endpoints
**File:** `HRMS-backend/src/controllers/employee.controller.js`  
**Time:** 1 hour

**New Endpoints:**
1. `GET /api/employees/me` - Get current employee's profile
2. `PUT /api/employees/me` - Update current employee's profile
3. `POST /api/employees/me/photo` - Upload profile photo

**Implementation:**
```javascript
// Get my profile
export const getMyProfile = async (req, res, next) => {
  try {
    const employee = await Employee.findOne({ user: req.user._id })
      .populate('department', 'name code')
      .populate('designation', 'title')
      .populate('grade', 'name level')
      .populate('reportingTo', 'firstName lastName employeeId');
    
    if (!employee) {
      return res.status(404).json({ success: false, error: 'Employee profile not found' });
    }
    
    res.status(200).json({ success: true, data: employee });
  } catch (error) {
    next(error);
  }
};

// Update my profile
export const updateMyProfile = async (req, res, next) => {
  try {
    const employee = await Employee.findOne({ user: req.user._id });
    
    if (!employee) {
      return res.status(404).json({ success: false, error: 'Employee profile not found' });
    }
    
    // Allow only certain fields to be updated
    const allowedFields = [
      'personalEmail', 'phone', 'address', 
      'emergencyContact', 'bankDetails', 'maritalStatus', 'bloodGroup'
    ];
    
    const updates = {};
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });
    
    const updated = await Employee.findByIdAndUpdate(
      employee._id,
      { $set: updates },
      { new: true, runValidators: true }
    );
    
    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};
```

**Acceptance Criteria:**
- [ ] `GET /api/employees/me` returns employee profile
- [ ] `PUT /api/employees/me` updates allowed fields only
- [ ] Profile photo upload works
- [ ] Proper validation and error handling
- [ ] Only employee can update their own profile

---

### Task 2.2: Add Profile Routes
**File:** `HRMS-backend/src/routes/employee.routes.js`  
**Time:** 15 minutes

**Changes:**
- Add new routes for profile endpoints
- Ensure authentication middleware is applied

**Routes:**
```javascript
router.get('/me', authenticate, getMyProfile);
router.put('/me', authenticate, updateMyProfile);
router.post('/me/photo', authenticate, upload.single('photo'), uploadProfilePhoto);
```

**Acceptance Criteria:**
- [ ] All routes added
- [ ] Authentication required
- [ ] File upload middleware for photo

---

### Task 2.3: Create My Profile Page
**File:** `HRMS-frontend/src/pages/employees/MyProfilePage.tsx`  
**Time:** 2 hours

**Features:**
- View personal details (read-only: name, employeeId, email, DOB)
- Edit allowed fields (phone, personal email, address, emergency contact, bank details)
- Display employment info (department, designation, grade, joining date)
- Show reporting manager
- Profile photo display and upload

**UI Sections:**
1. **Profile Header:** Photo, Name, Employee ID, Designation
2. **Personal Information:** Editable fields
3. **Employment Information:** Read-only (from admin)
4. **Emergency Contact:** Editable
5. **Bank Details:** Editable

**Acceptance Criteria:**
- [ ] Profile loads correctly
- [ ] Read-only fields are disabled
- [ ] Editable fields can be updated
- [ ] Form validation works
- [ ] Success/error messages displayed
- [ ] Profile photo upload works

---

### Task 2.4: Create Profile Service
**File:** `HRMS-frontend/src/services/employee.service.ts`  
**Time:** 30 minutes

**New Functions:**
```typescript
export const getMyProfile = async () => {
  const response = await api.get('/employees/me');
  return response.data;
};

export const updateMyProfile = async (data: Partial<Employee>) => {
  const response = await api.put('/employees/me', data);
  return response.data;
};

export const uploadProfilePhoto = async (file: File) => {
  const formData = new FormData();
  formData.append('photo', file);
  const response = await api.post('/employees/me/photo', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return response.data;
};
```

**Acceptance Criteria:**
- [ ] All API calls work correctly
- [ ] Error handling implemented
- [ ] TypeScript types correct

---

### Task 2.5: Add Profile Route
**File:** `HRMS-frontend/src/routes/AppRouter.tsx`  
**Time:** 15 minutes

**Changes:**
- Add route for `/profile` or `/employees/my-profile`
- Ensure it's protected (employee role)

**Acceptance Criteria:**
- [ ] Route added
- [ ] Protected route works
- [ ] Navigation accessible

---

## 📄 Phase 3: Document Management

### Task 3.1: Fix Document Upload Bug
**File:** `HRMS-backend/src/controllers/document.controller.js`  
**Time:** 30 minutes

**Current Bug:**
- Line 33: `fileUrl: /uploads/` is incorrect (should be full path)

**Fix:**
```javascript
fileUrl: `/uploads/${req.file.filename}`
```

**Acceptance Criteria:**
- [ ] File URL is correct
- [ ] Documents are accessible via URL
- [ ] File path is stored correctly

---

### Task 3.2: Add Document Verification Endpoint
**File:** `HRMS-backend/src/controllers/document.controller.js`  
**Time:** 45 minutes

**New Function:**
```javascript
export const verifyDocument = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { isVerified, remarks } = req.body;
    
    // Only admin/HR can verify
    if (!['admin', 'hr_admin'].includes(req.user.role)) {
      return res.status(403).json({ 
        success: false, 
        error: 'Only admins can verify documents' 
      });
    }
    
    const document = await Document.findByIdAndUpdate(
      id,
      {
        isVerified,
        verifiedBy: req.user._id,
        verifiedDate: new Date(),
        remarks
      },
      { new: true }
    );
    
    if (!document) {
      return res.status(404).json({ success: false, error: 'Document not found' });
    }
    
    res.status(200).json({ success: true, data: document });
  } catch (error) {
    next(error);
  }
};
```

**Acceptance Criteria:**
- [ ] Admin can verify documents
- [ ] Verification status stored
- [ ] Remarks can be added
- [ ] Proper authorization check

---

### Task 3.3: Add Document Routes
**File:** `HRMS-backend/src/routes/document.routes.js`  
**Time:** 15 minutes

**New Route:**
```javascript
router.put('/:id/verify', authenticate, requireRole(['admin', 'hr_admin']), verifyDocument);
```

**Acceptance Criteria:**
- [ ] Route added
- [ ] Role-based access control works

---

### Task 3.4: Enhance Document List Page
**File:** `HRMS-frontend/src/pages/documents/DocumentListPage.tsx`  
**Time:** 2 hours

**Features:**
- List all employee's documents
- Upload new document
- Document type selection (Aadhaar, PAN, Certificate, etc.)
- View document status (Pending/Verified/Rejected)
- Download/view documents
- Delete own documents

**UI Components:**
- Document list with cards
- Upload modal/form
- Document type selector
- Status badges
- Action buttons (view, download, delete)

**Acceptance Criteria:**
- [ ] Documents list loads from API
- [ ] Upload works correctly
- [ ] Document types are selectable
- [ ] Status is displayed correctly
- [ ] Download/view works
- [ ] Delete works (soft delete)

---

### Task 3.5: Create Document Upload Component
**File:** `HRMS-frontend/src/components/documents/DocumentUploadModal.tsx`  
**Time:** 1 hour

**Features:**
- File upload (drag & drop or browse)
- Document type selection
- Title input
- File validation (size, type)
- Upload progress

**Acceptance Criteria:**
- [ ] File upload works
- [ ] Validation works
- [ ] Progress indicator shows
- [ ] Success/error handling

---

### Task 3.6: Create Admin Document Verification Page
**File:** `HRMS-frontend/src/pages/documents/DocumentVerificationPage.tsx`  
**Time:** 2 hours

**Features:**
- List all pending documents
- Filter by employee, document type, status
- View document details
- Approve/reject documents
- Add verification remarks
- View document file

**UI:**
- Table/list of documents
- Filter/search
- Action buttons (Approve/Reject)
- Remarks textarea
- Document preview

**Acceptance Criteria:**
- [ ] Pending documents list loads
- [ ] Filtering works
- [ ] Approve/reject works
- [ ] Remarks can be added
- [ ] Document preview works
- [ ] Only admins can access

---

### Task 3.7: Create Document Service
**File:** `HRMS-frontend/src/services/document.service.ts` (NEW)  
**Time:** 30 minutes

**Functions:**
```typescript
export const getMyDocuments = async () => {
  const response = await api.get('/documents?employeeId=me');
  return response.data;
};

export const uploadDocument = async (file: File, data: { title: string; type: string }) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('title', data.title);
  formData.append('type', data.type);
  const response = await api.post('/documents', formData);
  return response.data;
};

export const verifyDocument = async (id: string, data: { isVerified: boolean; remarks?: string }) => {
  const response = await api.put(`/documents/${id}/verify`, data);
  return response.data;
};
```

**Acceptance Criteria:**
- [ ] All API calls work
- [ ] Error handling implemented
- [ ] TypeScript types correct

---

## 🧪 Phase 4: Testing & Integration

### Task 4.1: Test Organization Master Data
**Time:** 30 minutes

**Test Cases:**
- [ ] Seed script runs successfully
- [ ] All 30 departments created
- [ ] All departments have designations
- [ ] Employee creation works for all departments
- [ ] Payroll works with new grade mappings

---

### Task 4.2: Test Profile Features
**Time:** 45 minutes

**Test Cases:**
- [ ] Employee can view own profile
- [ ] Employee can update allowed fields
- [ ] Employee cannot update restricted fields
- [ ] Profile photo upload works
- [ ] Profile photo displays correctly
- [ ] Form validation works
- [ ] Error handling works

---

### Task 4.3: Test Document Management
**Time:** 45 minutes

**Test Cases:**
- [ ] Employee can upload documents
- [ ] Document types are correct
- [ ] File upload validation works
- [ ] Documents list correctly
- [ ] Admin can verify documents
- [ ] Verification status updates
- [ ] Document download works
- [ ] Document delete works

---

### Task 4.4: Integration Testing
**Time:** 30 minutes

**Test Scenarios:**
- [ ] Create employee → View profile → Upload document → Admin verifies
- [ ] Update profile → Changes reflect immediately
- [ ] Upload document → Appears in list → Status updates after verification

---

## 📝 Documentation Updates

### Task 5.1: Update Sprint Roadmap
**File:** `docs/SPRINT_ROADMAP.md`  
**Time:** 15 minutes

**Changes:**
- Mark Sprint 6 as complete
- Update progress percentage
- Add completion date

---

### Task 5.2: Create Sprint 6 Completion Document
**File:** `docs/SPRINT6_COMPLETION.md`  
**Time:** 30 minutes

**Content:**
- Summary of what was completed
- Features delivered
- Known issues (if any)
- Next steps for Sprint 7

---

## 🚨 Known Issues & Risks

### Risks
1. **Data Migration:** Existing employees in incomplete departments may need manual fixes
2. **File Storage:** Ensure uploads directory has proper permissions
3. **Document Types:** May need to add more document types later

### Mitigation
- Run seed script in development first
- Test with sample data
- Document any manual fixes needed

---

## ✅ Definition of Done

Sprint 6 is complete when:

- [ ] All 30 departments seeded with designations
- [ ] Employee creation works for all departments
- [ ] Employee profile page is functional
- [ ] Document upload works
- [ ] Document verification works
- [ ] All tests pass
- [ ] Documentation updated
- [ ] No critical bugs

---

## 📅 Timeline

**Day 1:**
- Morning: Phase 1 (Organization Master Data Fix)
- Afternoon: Phase 2 (Profile Backend + Frontend)

**Day 2:**
- Morning: Phase 3 (Document Management)
- Afternoon: Testing & Bug Fixes

**Day 3:**
- Morning: Final testing & Integration
- Afternoon: Documentation & Handoff

---

## 🎯 Success Metrics

- ✅ 100% of departments have designations
- ✅ Employee creation success rate: 100%
- ✅ Profile page loads in < 2 seconds
- ✅ Document upload success rate: > 95%
- ✅ Zero critical bugs

---

## 📚 Related Documents

- `docs/SPRINT_ROADMAP.md` - Overall project roadmap
- `docs/HANDOFF_SPRINT3.md` - Previous sprint handoff
- `docs/COMPLETED_SPRINTS_LOG.md` - Completed features log
- `HRMS-backend/src/utils/seed_govt_masters.js` - Seed script reference

---

**Last Updated:** [Date]  
**Status:** Ready to Start  
**Assigned To:** [Developer Name]




