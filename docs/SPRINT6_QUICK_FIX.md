# Sprint 6 - Quick Fix: Empty Designation Dropdown

## 🔴 Problem
When selecting a department (e.g., "Legal / Compliance"), the designation dropdown is empty.

## ✅ Root Cause
The seed script hasn't been run yet, so designations don't exist in the database.

## 🚀 Solution: Run the Seed Script

### Step 1: Open Terminal
Navigate to the backend directory:
```bash
cd HRMS-backend
```

### Step 2: Run Seed Script
```bash
node src/utils/seed_govt_masters.js
```

### Step 3: Verify Output
You should see:
```
✅ Pay Levels Synced (Safe Mode)
✅ Departments Synced
✅ Designations Synced (Template Based)
--- Seed Completed ---
```

### Step 4: Refresh Frontend
- Refresh your browser
- Try selecting "Legal / Compliance" again
- You should now see 8 designations:
  - Head of Department
  - Under Secretary
  - Section Officer
  - Senior Assistant
  - Junior Assistant
  - Supervisor
  - Driver
  - Multi Tasking Staff

## 📋 What the Seed Script Does

1. **Creates 13 Pay Levels** (L1 to L14)
2. **Creates 30 Departments** including:
   - Legal / Compliance (LEG)
   - All other departments
3. **Creates Designations** for each department:
   - Each department gets 8 designations based on its template
   - Legal / Compliance uses ADMIN_CORE template

## ✅ After Running Seed Script

- All 30 departments will have designations
- Employee creation will work for all departments
- No more empty designation dropdowns!

## 🆘 If You Still See Empty Dropdown

1. Check if seed script ran successfully
2. Check MongoDB connection
3. Verify departments exist: Check `/api/organization/departments`
4. Verify designations exist: Check `/api/organization/designations`

---

**Note:** The seed script is safe to run multiple times. It uses `upsert` so it won't duplicate data.




