# MongoDB Database Schemas

## Overview
This document defines all MongoDB collections and their schemas using Mongoose for the Government HRMS system.

---

## 1. Users Collection

```javascript
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  role: {
    type: String,
    enum: ['admin', 'hr_admin', 'manager', 'employee'],
    default: 'employee'
  },
  employeeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: {
    type: Date
  },
  refreshToken: {
    type: String
  }
}, {
  timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// Method to compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
```

---

## 2. Employees Collection

```javascript
const employeeSchema = new mongoose.Schema({
  employeeId: {
    type: String,
    required: true,
    unique: true
  },
  firstName: {
    type: String,
    required: true,
    trim: true
  },
  lastName: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  phone: {
    type: String,
    required: true
  },
  dateOfBirth: {
    type: Date,
    required: true
  },
  gender: {
    type: String,
    enum: ['male', 'female', 'other'],
    required: true
  },
  address: {
    street: String,
    city: String,
    state: String,
    pincode: String
  },
  department: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Department',
    required: true
  },
  designation: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Designation',
    required: true
  },
  grade: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Grade',
    required: true
  },
  joiningDate: {
    type: Date,
    required: true
  },
  employmentType: {
    type: String,
    enum: ['permanent', 'contract', 'temporary'],
    default: 'permanent'
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'terminated'],
    default: 'active'
  },
  reportingManager: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee'
  },
  profileImage: {
    type: String
  },
  emergencyContact: {
    name: String,
    relationship: String,
    phone: String
  },
  bankDetails: {
    accountNumber: String,
    ifscCode: String,
    bankName: String,
    branchName: String
  },
  isDeleted: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Index for search optimization
employeeSchema.index({ firstName: 'text', lastName: 'text', employeeId: 'text' });
employeeSchema.index({ department: 1, status: 1 });

module.exports = mongoose.model('Employee', employeeSchema);
```

---

## 3. Attendance Collection

```javascript
const attendanceSchema = new mongoose.Schema({
  employee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  checkIn: {
    type: Date
  },
  checkOut: {
    type: Date
  },
  status: {
    type: String,
    enum: ['present', 'absent', 'half_day', 'leave'],
    required: true
  },
  workingHours: {
    type: Number,
    default: 0
  },
  remarks: {
    type: String
  },
  location: {
    latitude: Number,
    longitude: Number
  }
}, {
  timestamps: true
});

// Compound index for unique attendance per employee per day
attendanceSchema.index({ employee: 1, date: 1 }, { unique: true });

// Calculate working hours before saving
attendanceSchema.pre('save', function(next) {
  if (this.checkIn && this.checkOut) {
    const hours = (this.checkOut - this.checkIn) / (1000 * 60 * 60);
    this.workingHours = Math.round(hours * 100) / 100;
  }
  next();
});

module.exports = mongoose.model('Attendance', attendanceSchema);
```

---

## 4. Leave Applications Collection

```javascript
const leaveSchema = new mongoose.Schema({
  employee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    required: true
  },
  leaveType: {
    type: String,
    enum: ['casual', 'sick', 'earned', 'maternity', 'paternity', 'unpaid'],
    required: true
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  days: {
    type: Number,
    required: true
  },
  reason: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'cancelled'],
    default: 'pending'
  },
  appliedDate: {
    type: Date,
    default: Date.now
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  approvedDate: {
    type: Date
  },
  remarks: {
    type: String
  },
  attachments: [{
    fileName: String,
    fileUrl: String
  }]
}, {
  timestamps: true
});

// Index for querying
leaveSchema.index({ employee: 1, status: 1 });
leaveSchema.index({ startDate: 1, endDate: 1 });

// Calculate days before saving
leaveSchema.pre('save', function(next) {
  if (this.startDate && this.endDate) {
    const diffTime = Math.abs(this.endDate - this.startDate);
    this.days = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  }
  next();
});

module.exports = mongoose.model('Leave', leaveSchema);
```

---

## 5. Leave Balance Collection

```javascript
const leaveBalanceSchema = new mongoose.Schema({
  employee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    required: true
  },
  year: {
    type: Number,
    required: true
  },
  leaveBalances: [{
    leaveType: {
      type: String,
      enum: ['casual', 'sick', 'earned', 'maternity', 'paternity'],
      required: true
    },
    total: {
      type: Number,
      required: true
    },
    used: {
      type: Number,
      default: 0
    },
    remaining: {
      type: Number,
      required: true
    }
  }]
}, {
  timestamps: true
});

// Compound unique index
leaveBalanceSchema.index({ employee: 1, year: 1 }, { unique: true });

module.exports = mongoose.model('LeaveBalance', leaveBalanceSchema);
```

---

## 6. Payroll Collection

```javascript
const payrollSchema = new mongoose.Schema({
  employee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    required: true
  },
  month: {
    type: Number,
    required: true,
    min: 1,
    max: 12
  },
  year: {
    type: Number,
    required: true
  },
  basicSalary: {
    type: Number,
    required: true
  },
  allowances: {
    hra: { type: Number, default: 0 },
    da: { type: Number, default: 0 },
    transport: { type: Number, default: 0 },
    medical: { type: Number, default: 0 },
    special: { type: Number, default: 0 }
  },
  deductions: {
    pf: { type: Number, default: 0 },
    tax: { type: Number, default: 0 },
    insurance: { type: Number, default: 0 },
    loan: { type: Number, default: 0 },
    other: { type: Number, default: 0 }
  },
  grossSalary: {
    type: Number,
    required: true
  },
  totalDeductions: {
    type: Number,
    required: true
  },
  netSalary: {
    type: Number,
    required: true
  },
  paymentDate: {
    type: Date
  },
  paymentMode: {
    type: String,
    enum: ['bank_transfer', 'cheque', 'cash'],
    default: 'bank_transfer'
  },
  status: {
    type: String,
    enum: ['pending', 'processed', 'paid'],
    default: 'pending'
  },
  remarks: {
    type: String
  }
}, {
  timestamps: true
});

// Compound unique index
payrollSchema.index({ employee: 1, month: 1, year: 1 }, { unique: true });

// Calculate totals before saving
payrollSchema.pre('save', function(next) {
  // Calculate gross salary
  const totalAllowances = Object.values(this.allowances).reduce((sum, val) => sum + val, 0);
  this.grossSalary = this.basicSalary + totalAllowances;
  
  // Calculate total deductions
  this.totalDeductions = Object.values(this.deductions).reduce((sum, val) => sum + val, 0);
  
  // Calculate net salary
  this.netSalary = this.grossSalary - this.totalDeductions;
  
  next();
});

module.exports = mongoose.model('Payroll', payrollSchema);
```

---

## 7. Performance Reviews Collection

```javascript
const performanceReviewSchema = new mongoose.Schema({
  employee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    required: true
  },
  reviewer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  reviewPeriod: {
    type: String,
    enum: ['Q1', 'Q2', 'Q3', 'Q4', 'Annual'],
    required: true
  },
  year: {
    type: Number,
    required: true
  },
  ratings: {
    technical: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    communication: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    teamwork: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    leadership: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    punctuality: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    overall: {
      type: Number,
      min: 1,
      max: 5
    }
  },
  strengths: {
    type: String
  },
  areasOfImprovement: {
    type: String
  },
  goals: [{
    type: String
  }],
  comments: {
    type: String
  },
  reviewDate: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['draft', 'completed', 'acknowledged'],
    default: 'draft'
  },
  employeeComments: {
    type: String
  },
  acknowledgedDate: {
    type: Date
  }
}, {
  timestamps: true
});

// Calculate overall rating before saving
performanceReviewSchema.pre('save', function(next) {
  const { technical, communication, teamwork, leadership, punctuality } = this.ratings;
  this.ratings.overall = Math.round((technical + communication + teamwork + leadership + punctuality) / 5 * 10) / 10;
  next();
});

module.exports = mongoose.model('PerformanceReview', performanceReviewSchema);
```

---

## 8. Documents Collection

```javascript
const documentSchema = new mongoose.Schema({
  employee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    required: true
  },
  title: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['resume', 'certificate', 'id_proof', 'address_proof', 'educational', 'experience', 'other'],
    required: true
  },
  fileName: {
    type: String,
    required: true
  },
  fileUrl: {
    type: String,
    required: true
  },
  fileSize: {
    type: Number
  },
  mimeType: {
    type: String
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  uploadedDate: {
    type: Date,
    default: Date.now
  },
  expiryDate: {
    type: Date
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  verifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  verifiedDate: {
    type: Date
  },
  remarks: {
    type: String
  },
  isDeleted: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Index for querying
documentSchema.index({ employee: 1, type: 1 });

module.exports = mongoose.model('Document', documentSchema);
```

---

## 9. Grievances Collection

```javascript
const grievanceSchema = new mongoose.Schema({
  employee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    required: true
  },
  ticketNumber: {
    type: String,
    unique: true,
    required: true
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  category: {
    type: String,
    enum: ['workplace', 'harassment', 'discrimination', 'salary', 'benefits', 'workload', 'management', 'other'],
    required: true
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },
  status: {
    type: String,
    enum: ['open', 'in_progress', 'resolved', 'closed', 'rejected'],
    default: 'open'
  },
  submittedDate: {
    type: Date,
    default: Date.now
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  assignedDate: {
    type: Date
  },
  resolution: {
    type: String
  },
  resolvedDate: {
    type: Date
  },
  closedDate: {
    type: Date
  },
  attachments: [{
    fileName: String,
    fileUrl: String
  }],
  comments: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    comment: String,
    date: {
      type: Date,
      default: Date.now
    }
  }],
  isAnonymous: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Generate ticket number before saving
grievanceSchema.pre('save', async function(next) {
  if (!this.ticketNumber) {
    const count = await this.constructor.countDocuments();
    this.ticketNumber = `GRV${String(count + 1).padStart(6, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Grievance', grievanceSchema);
```

---

## 10. Departments Collection

```javascript
const departmentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true
  },
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true
  },
  headOfDepartment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee'
  },
  description: {
    type: String
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Department', departmentSchema);
```

---

## 11. Designations Collection

```javascript
const designationSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    unique: true
  },
  level: {
    type: String,
    enum: ['junior', 'mid', 'senior', 'lead', 'manager', 'director', 'executive'],
    required: true
  },
  department: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Department'
  },
  description: {
    type: String
  },
  responsibilities: [{
    type: String
  }],
  requiredQualifications: [{
    type: String
  }],
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Designation', designationSchema);
```

---

## 12. Grades Collection

```javascript
const gradeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true
  },
  level: {
    type: Number,
    required: true,
    unique: true
  },
  minSalary: {
    type: Number,
    required: true
  },
  maxSalary: {
    type: Number,
    required: true
  },
  benefits: [{
    type: String
  }],
  leaveEntitlements: {
    casual: { type: Number, default: 12 },
    sick: { type: Number, default: 10 },
    earned: { type: Number, default: 15 }
  },
  description: {
    type: String
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Grade', gradeSchema);
```

---

## 13. Audit Logs Collection

```javascript
const auditLogSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  action: {
    type: String,
    required: true
  },
  resource: {
    type: String,
    required: true
  },
  resourceId: {
    type: mongoose.Schema.Types.ObjectId
  },
  details: {
    type: mongoose.Schema.Types.Mixed
  },
  ipAddress: {
    type: String
  },
  userAgent: {
    type: String
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: false
});

// Index for querying
auditLogSchema.index({ user: 1, timestamp: -1 });
auditLogSchema.index({ resource: 1, timestamp: -1 });

module.exports = mongoose.model('AuditLog', auditLogSchema);
```

---

## Database Indexes Summary

### Critical Indexes for Performance:

1. **Employees Collection:**
   - Text index on firstName, lastName, employeeId
   - Compound index on department + status

2. **Attendance Collection:**
   - Unique compound index on employee + date
   - Index on date for range queries

3. **Leave Applications:**
   - Index on employee + status
   - Index on startDate + endDate

4. **Payroll:**
   - Unique compound index on employee + month + year

5. **Audit Logs:**
   - Index on user + timestamp
   - Index on resource + timestamp

---

## Data Validation Rules

1. **Email Validation:** Use regex pattern for valid email format
2. **Phone Validation:** 10-digit number validation
3. **Date Validation:** Ensure dates are in valid range
4. **Salary Validation:** Positive numbers only
5. **File Size Validation:** Maximum 5MB for document uploads
6. **Password Strength:** Minimum 8 characters, at least one uppercase, one lowercase, one number

---

## Relationships Diagram

```
Users ──────────┐
                │
                ├──> Employees ──┬──> Attendance
                │                │
                │                ├──> Leave Applications
                │                │
                │                ├──> Payroll
                │                │
                │                ├──> Performance Reviews
                │                │
                │                ├──> Documents
                │                │
                │                └──> Grievances
                │
                ├──> Departments
                │
                ├──> Designations
                │
                ├──> Grades
                │
                └──> Audit Logs
```

---

## Sample Data Seeding Script

```javascript
// seed.js - Sample script to populate initial data

const mongoose = require('mongoose');
const Department = require('./models/Department');
const Grade = require('./models/Grade');
const Designation = require('./models/Designation');

async function seedDatabase() {
  // Seed Departments
  const departments = await Department.insertMany([
    { name: 'Information Technology', code: 'IT', description: 'IT Department' },
    { name: 'Human Resources', code: 'HR', description: 'HR Department' },
    { name: 'Finance', code: 'FIN', description: 'Finance Department' },
    { name: 'Administration', code: 'ADMIN', description: 'Administration' }
  ]);

  // Seed Grades
  const grades = await Grade.insertMany([
    { 
      name: 'Grade A', 
      level: 1, 
      minSalary: 30000, 
      maxSalary: 50000,
      benefits: ['Health Insurance', 'PF'],
      leaveEntitlements: { casual: 12, sick: 10, earned: 15 }
    },
    { 
      name: 'Grade B', 
      level: 2, 
      minSalary: 50000, 
      maxSalary: 80000,
      benefits: ['Health Insurance', 'PF', 'LTA'],
      leaveEntitlements: { casual: 15, sick: 12, earned: 18 }
    }
  ]);

  // Seed Designations
  await Designation.insertMany([
    { title: 'Software Engineer', level: 'mid', department: departments[0]._id },
    { title: 'HR Manager', level: 'manager', department: departments[1]._id },
    { title: 'Accountant', level: 'mid', department: departments[2]._id }
  ]);

  console.log('Database seeded successfully!');
}

module.exports = seedDatabase;
```