# Sprint 3: Attendance Module - Implementation Plan

## 🎯 Goal
Build a complete attendance tracking system with real data from database, replacing dummy dashboard stats.

---

## Current State

### ✅ What Exists
- Dashboard shows dummy attendance: `90.9%`, `20 present`, `2 absent`
- Basic attendance routes/pages exist (placeholders)
- User authentication working
- Employee records in database

### ❌ What's Missing
- Attendance tracking (no records in DB)
- Mark attendance functionality
- Attendance history view
- Correction requests
- Real attendance calculations
- Shift/schedule management

---

## Proposed Changes

### Backend Changes

#### 1. Attendance Model

**New File:** `src/models/Attendance.js`

```javascript
{
  employee: ObjectId (ref: Employee),
  user: ObjectId (ref: User),
  date: Date (required, indexed),
  status: Enum ['present', 'absent', 'late', 'half-day', 'on-leave'],
  checkInTime: Date,
  checkOutTime: Date,
  workingHours: Number,
  remarks: String,
  location: {
    latitude: Number,
    longitude: Number,
    address: String
  },
  isManualEntry: Boolean,
  createdBy: ObjectId (ref: User),
  createdAt: Date,
  updatedAt: Date
}
```

**Validations:**
- One attendance record per employee per day
- checkInTime < checkOutTime
- Auto-calculate workingHours
- Status auto-set based on checkInTime (late if after 10 AM)

---

#### 2. Attendance Correction Model

**New File:** `src/models/AttendanceCorrection.js`

```javascript
{
  employee: ObjectId (ref: Employee),
  user: ObjectId (ref: User),
  attendanceDate: Date,
  originalStatus: String,
  requestedStatus: String,
  requestedCheckIn: Date,
  requestedCheckOut: Date,
  reason: String (required),
  status: Enum ['pending', 'approved', 'rejected'],
  approvedBy: ObjectId (ref: User),
  approvedAt: Date,
  rejectionReason: String,
  createdAt: Date
}
```

---

#### 3. Shift/Schedule Model (Optional for Phase 2)

**New File:** `src/models/Shift.js`

```javascript
{
  name: String,  // "General Shift", "Morning Shift"
  startTime: String,  // "09:00"
  endTime: String,    // "18:00"
  gracePeriod: Number,  // 15 minutes
  isDefault: Boolean
}
```

---

#### 4. Attendance Controller

**New File:** `src/controllers/attendance.controller.js`

**Endpoints:**

**a) Mark Attendance (Check-in)**
```javascript
POST /api/attendance/check-in
Body: { location: { lat, lng, address } }
Logic:
  - Check if already checked in today
  - Create attendance record with status 'present'
  - Mark as 'late' if checkInTime > 10:00 AM
  - Return success
```

**b) Mark Check-out**
```javascript
POST /api/attendance/check-out
Body: { location: { lat, lng, address } }
Logic:
  - Find today's attendance record
  - Update checkOutTime
  - Calculate workingHours
  - Return success
```

**c) Get My Attendance**
```javascript
GET /api/attendance/me?month=12&year=2024
Returns:
  - All attendance records for logged-in employee
  - Monthly summary (present, absent, late, percentage)
  - Weekly breakdown
```

**d) Get Attendance by Employee (Admin/Manager)**
```javascript
GET /api/attendance/employee/:id?month=12&year=2024
Permissions: admin, manager (for their team)
Returns: Attendance records for specific employee
```

**e) Submit Correction Request**
```javascript
POST /api/attendance/correction
Body: {
  attendanceDate,
  requestedStatus,
  requestedCheckIn,
  requestedCheckOut,
  reason
}
Logic:
  - Create AttendanceCorrection record
  - Status: pending
  - Notify manager
```

**f) Approve/Reject Correction**
```javascript
PUT /api/attendance/correction/:id/approve
PUT /api/attendance/correction/:id/reject
Body: { rejectionReason }
Permissions: admin, manager
Logic:
  - Update correction status
  - If approved, update original attendance record
  - Notify employee
```

**g) Get Attendance Summary (for Dashboard)**
```javascript
GET /api/attendance/summary
Returns:
  - For employee: Their monthly stats
  - For admin: System-wide stats (today's attendance, monthly avg)
```

---

### Frontend Changes

#### 1. My Attendance Page

**File:** `MyAttendancePage.tsx` (update existing)

**Components:**
- **Header**: Current month, attendance %
- **Quick Actions**: 
  - [Check In] button (green, prominent)
  - [Check Out] button (red, shows working hours)
  - [Request Correction] button
- **Calendar View**: 
  - Shows entire month
  - Color coded: Green (present), Red (absent), Yellow (late), Blue (leave)
  - Click date to see details
- **Monthly Stats Card**:
  - Total days
  - Present days
  - Absent days
  - Late days
  - Attendance %
- **Recent Attendance Table**:
  - Date
  - Check-in time
  - Check-out time
  - Working hours
  - Status

**Features:**
- Auto-disable Check-in if already checked in
- Show current time
- Real-time location capture
- Confirmation dialogs

---

#### 2. Attendance Correction Dialog

**Component:** `AttendanceCorrectionDialog.tsx`

**Fields:**
- Date picker (select date to correct)
- Current status (read-only)
- Requested status (dropdown)
- Requested check-in time
- Requested check-out time
- Reason (textarea, required)

**Validation:**
- Can't request correction for >30 days old
- Reason must be >20 characters

---

#### 3. Team Attendance Page (Manager/Admin)

**File:** `TeamAttendancePage.tsx` (update existing)

**Components:**
- **Date Selector**: Choose date
- **Summary Cards**:
  - Total employees
  - Present today
  - Absent today
  - Late today
- **Employee List Table**:
  - Employee name
  - Department
  - Check-in time
  - Status
  - Working hours
  - Filter: All, Present, Absent, Late
- **Export Button**: Download attendance report (CSV)

---

#### 4. Attendance Admin Page

**File:** `AttendanceAdminPage.tsx` (update existing)

**Components:**
- **Pending Corrections Tab**:
  - List of pending correction requests
  - Employee name, date, reason
  - [Approve] [Reject] buttons
- **Manual Entry Tab**:
  - For marking attendance for employees who forgot
  - Employee selector
  - Date picker
  - Status, check-in, check-out
  - Reason
- **Reports Tab**:
  - Monthly attendance report
  - Defaulters list
  - Department-wise summary

---

#### 5. Update Dashboard with Real Data

**File:** `EmployeeDashboardPage.tsx`

**Changes:**
- Replace dummy `attendance: { percentage: 90.9 }` 
- Call `GET /api/attendance/summary`
- Display real data from API

**File:** `AdminDashboardPage.tsx`

**Changes:**
- Replace dummy today's attendance
- Call `GET /api/attendance/summary`
- Show real present/absent count

---

## File Structure

```
backend/
├── src/
│   ├── models/
│   │   ├── Attendance.js (NEW)
│   │   ├── AttendanceCorrection.js (NEW)
│   │   └── Shift.js (NEW - optional)
│   ├── controllers/
│   │   └── attendance.controller.js (NEW)
│   └── routes/
│       └── attendance.routes.js (UPDATE)

frontend/
├── src/
│   ├── pages/
│   │   ├── attendance/
│   │   │   ├── MyAttendancePage.tsx (UPDATE)
│   │   │   ├── TeamAttendancePage.tsx (UPDATE)
│   │   │   └── AttendanceAdminPage.tsx (UPDATE)
│   │   └── dashboard/
│   │       ├── EmployeeDashboardPage.tsx (UPDATE)
│   │       └── AdminDashboardPage.tsx (UPDATE)
│   ├── components/
│   │   └── attendance/
│   │       ├── AttendanceCalendar.tsx (NEW)
│   │       ├── CheckInButton.tsx (NEW)
│   │       ├── CorrectionDialog.tsx (NEW)
│   │       └── AttendanceStatsCard.tsx (NEW)
│   └── services/
│       └── attendance.service.ts (UPDATE)
```

---

## Implementation Steps

### Phase 1: Backend Core (2-3 hours)
1. Create Attendance model
2. Create AttendanceCorrection model  
3. Create attendance controller with basic endpoints:
   - POST /check-in
   - POST /check-out
   - GET /me
   - GET /summary
4. Add routes and test with Postman

### Phase 2: Employee Pages (3-4 hours)
5. Create attendance service
6. Update MyAttendancePage:
   - Check-in/Check-out buttons
   - Monthly calendar view
   - Recent attendance table
7. Create AttendanceCalendar component
8. Update dashboard with real data

### Phase 3: Correction Workflow (2 hours)
9. Add correction request endpoint
10. Create CorrectionDialog component
11. Add correction request button to MyAttendancePage

### Phase 4: Admin Features (2-3 hours)
12. Create TeamAttendancePage
13. Create AttendanceAdminPage
14. Add approval/rejection endpoints
15. Add manual entry feature

---

## Database Indexes

For performance:
```javascript
Attendance:
  - { employee: 1, date: 1 } (unique)
  - { date: 1, status: 1 }
  - { user: 1, date: -1 }

AttendanceCorrection:
  - { employee: 1, status: 1 }
  - { status: 1, createdAt: -1 }
```

---

## Validation Rules

1. **Check-in Rules:**
   - Can only check-in once per day
   - Can't check-in for past dates
   - Must be between 6 AM - 12 PM (configurable)

2. **Check-out Rules:**
   - Must check-in first
   - checkOutTime > checkInTime
   - Must be same day

3. **Correction Rules:**
   - Can't request for >30 days old
   - Can't request for future dates
   - Must provide reason (>20 chars)
   - Only one pending request per date

---

## Business Logic

### Attendance Status Calculation

```javascript
determineStatus(checkInTime):
  const workStartTime = "10:00"
  const gracePeriod = 15 minutes
  
  if checkInTime <= workStartTime:
    return "present"
  else if checkInTime <= (workStartTime + gracePeriod):
    return "late"
  else:
    return "absent"  // Marked absent if very late
```

### Working Hours Calculation

```javascript
calculateWorkingHours(checkIn, checkOut):
  const diff = checkOut - checkIn
  const hours = diff / (1000 * 60 * 60)
  const breakTime = 1  // 1 hour lunch break
  return Math.max(0, hours - breakTime)
```

### Attendance Percentage

```javascript
calculatePercentage(month, year):
  const totalWorkingDays = getWorkingDays(month, year)
  const presentDays = countRecords(status: 'present' or 'late')
  return (presentDays / totalWorkingDays) * 100
```

---

## API Response Examples

### GET /api/attendance/me?month=12&year=2024

```json
{
  "success": true,
  "data": {
    "summary": {
      "totalDays": 22,
      "present": 20,
      "absent": 2,
      "late": 1,
      "percentage": 90.9,
      "totalWorkingHours": 176.5
    },
    "records": [
      {
        "_id": "...",
        "date": "2024-12-05",
        "status": "present",
        "checkInTime": "2024-12-05T09:15:00Z",
        "checkOutTime": "2024-12-05T18:00:00Z",
        "workingHours": 8,
        "location": { "address": "Office" }
      }
    ]
  }
}
```

### POST /api/attendance/check-in

**Request:**
```json
{
  "location": {
    "latitude": 19.0760,
    "longitude": 72.8777,
    "address": "Mumbai Office"
  }
}
```

**Response:**
```json
{
  "success": true,
  "message": "Checked in successfully",
  "data": {
    "checkInTime": "2024-12-05T09:15:00Z",
    "status": "present"
  }
}
```

---

## Success Criteria

✅ Employee can mark attendance (check-in/check-out)  
✅ Employee can view monthly attendance with calendar  
✅ Employee can request attendance corrections  
✅ Manager/Admin can see team attendance  
✅ Manager/Admin can approve/reject corrections  
✅ Dashboard shows REAL attendance data from DB  
✅ Attendance percentage calculated correctly  
✅ Late status auto-set based on check-in time  

---

## Testing Plan

### Test 1: Mark Attendance
1. Login as employee
2. Click "Check In" button
3. Verify record created in DB
4. Verify dashboard shows updated stats

### Test 2: View History
1. Fetch attendance for current month
2. Verify calendar shows correct status
3. Check attendance percentage calculation

### Test 3: Correction Request
1. Submit correction for yesterday
2. Verify request created
3. Login as manager
4. Approve request
5. Verify attendance record updated

### Test 4: Admin View
1. Login as admin
2. View today's attendance
3. Verify count matches DB records

---

## Future Enhancements (Post-Sprint 3)

- Biometric integration
- Geofence validation (check-in only from office)
- Shift scheduling
- Overtime tracking
- Public holiday management
- Auto-mark absent for no check-in
- Mobile app for attendance
- Face recognition

---

## Estimated Effort

- **Backend**: 3-4 hours
- **Frontend**: 5-6 hours  
- **Testing**: 2 hours
- **Integration with Dashboard**: 1 hour

**Total: 11-13 hours (1.5-2 days)**

---

## Next Sprint Preview

**Sprint 4:** Leave Management Module
- Apply for leave
- Leave approval workflow
- Leave balance tracking
- Calendar integration
