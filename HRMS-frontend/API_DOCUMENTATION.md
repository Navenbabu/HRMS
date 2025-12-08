# Government HRMS - Backend API Documentation

## Overview
This document provides complete API specifications for building a Node.js/Express backend with MongoDB for the Government HRMS system.

## Technology Stack (Recommended)
- **Runtime:** Node.js (v18+)
- **Framework:** Express.js
- **Database:** MongoDB with Mongoose ODM
- **Authentication:** JWT (JSON Web Tokens)
- **Validation:** express-validator or Joi
- **Security:** bcrypt for password hashing, helmet for security headers

## Base URL
```
Development: http://localhost:5000/api
Production: https://your-domain.com/api
```

## Authentication
All protected endpoints require JWT token in the Authorization header:
```
Authorization: Bearer <jwt_token>
```

## Response Format
All API responses follow this structure:

**Success Response:**
```json
{
  "success": true,
  "data": { ... },
  "message": "Operation successful"
}
```

**Error Response:**
```json
{
  "success": false,
  "error": "Error message",
  "details": { ... }
}
```

## HTTP Status Codes
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error

---

## 1. Authentication APIs

### 1.1 Login
**POST** `/auth/login`

**Request Body:**
```json
{
  "username": "string",
  "password": "string"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "token": "jwt_token_string",
    "user": {
      "id": "string",
      "username": "string",
      "email": "string",
      "role": "admin|hr_admin|manager|employee",
      "employeeId": "string"
    }
  }
}
```

### 1.2 Logout
**POST** `/auth/logout`

**Headers:** Authorization required

**Response:**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

### 1.3 Refresh Token
**POST** `/auth/refresh`

**Request Body:**
```json
{
  "refreshToken": "string"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "token": "new_jwt_token"
  }
}
```

### 1.4 Change Password
**POST** `/auth/change-password`

**Headers:** Authorization required

**Request Body:**
```json
{
  "currentPassword": "string",
  "newPassword": "string"
}
```

---

## 2. Employee Management APIs

### 2.1 Get All Employees
**GET** `/employees`

**Headers:** Authorization required

**Query Parameters:**
- `page` (number, default: 1)
- `limit` (number, default: 10)
- `search` (string, optional)
- `department` (string, optional)
- `status` (active|inactive, optional)

**Response:**
```json
{
  "success": true,
  "data": {
    "employees": [
      {
        "id": "string",
        "employeeId": "string",
        "firstName": "string",
        "lastName": "string",
        "email": "string",
        "phone": "string",
        "department": "string",
        "designation": "string",
        "joiningDate": "ISO date",
        "status": "active|inactive",
        "profileImage": "string"
      }
    ],
    "pagination": {
      "total": 100,
      "page": 1,
      "pages": 10,
      "limit": 10
    }
  }
}
```

### 2.2 Get Employee by ID
**GET** `/employees/:id`

**Headers:** Authorization required

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "string",
    "employeeId": "string",
    "firstName": "string",
    "lastName": "string",
    "email": "string",
    "phone": "string",
    "dateOfBirth": "ISO date",
    "gender": "male|female|other",
    "address": {
      "street": "string",
      "city": "string",
      "state": "string",
      "pincode": "string"
    },
    "department": "string",
    "designation": "string",
    "grade": "string",
    "joiningDate": "ISO date",
    "employmentType": "permanent|contract|temporary",
    "status": "active|inactive",
    "reportingManager": "string",
    "profileImage": "string",
    "emergencyContact": {
      "name": "string",
      "relationship": "string",
      "phone": "string"
    }
  }
}
```

### 2.3 Create Employee
**POST** `/employees`

**Headers:** Authorization required (admin/hr_admin only)

**Request Body:**
```json
{
  "employeeId": "string",
  "firstName": "string",
  "lastName": "string",
  "email": "string",
  "phone": "string",
  "dateOfBirth": "ISO date",
  "gender": "male|female|other",
  "address": {
    "street": "string",
    "city": "string",
    "state": "string",
    "pincode": "string"
  },
  "department": "string",
  "designation": "string",
  "grade": "string",
  "joiningDate": "ISO date",
  "employmentType": "permanent|contract|temporary",
  "reportingManager": "string",
  "emergencyContact": {
    "name": "string",
    "relationship": "string",
    "phone": "string"
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "string",
    "employeeId": "string",
    ...
  },
  "message": "Employee created successfully"
}
```

### 2.4 Update Employee
**PUT** `/employees/:id`

**Headers:** Authorization required (admin/hr_admin only)

**Request Body:** Same as Create Employee

### 2.5 Delete Employee
**DELETE** `/employees/:id`

**Headers:** Authorization required (admin only)

---

## 3. Attendance APIs

### 3.1 Get Attendance Records
**GET** `/attendance`

**Headers:** Authorization required

**Query Parameters:**
- `employeeId` (string, optional)
- `startDate` (ISO date)
- `endDate` (ISO date)
- `status` (present|absent|half_day|leave, optional)

**Response:**
```json
{
  "success": true,
  "data": {
    "records": [
      {
        "id": "string",
        "employeeId": "string",
        "date": "ISO date",
        "checkIn": "ISO datetime",
        "checkOut": "ISO datetime",
        "status": "present|absent|half_day|leave",
        "workingHours": "number",
        "remarks": "string"
      }
    ]
  }
}
```

### 3.2 Mark Attendance
**POST** `/attendance/mark`

**Headers:** Authorization required

**Request Body:**
```json
{
  "employeeId": "string",
  "date": "ISO date",
  "checkIn": "ISO datetime",
  "status": "present|half_day"
}
```

### 3.3 Update Check-Out
**PUT** `/attendance/:id/checkout`

**Headers:** Authorization required

**Request Body:**
```json
{
  "checkOut": "ISO datetime"
}
```

### 3.4 Get Attendance Summary
**GET** `/attendance/summary`

**Headers:** Authorization required

**Query Parameters:**
- `employeeId` (string)
- `month` (number, 1-12)
- `year` (number)

**Response:**
```json
{
  "success": true,
  "data": {
    "employeeId": "string",
    "month": 11,
    "year": 2024,
    "totalDays": 30,
    "presentDays": 22,
    "absentDays": 3,
    "leaveDays": 5,
    "halfDays": 0,
    "averageWorkingHours": 8.5
  }
}
```

---

## 4. Leave Management APIs

### 4.1 Get Leave Applications
**GET** `/leaves`

**Headers:** Authorization required

**Query Parameters:**
- `employeeId` (string, optional)
- `status` (pending|approved|rejected, optional)
- `startDate` (ISO date, optional)
- `endDate` (ISO date, optional)

**Response:**
```json
{
  "success": true,
  "data": {
    "leaves": [
      {
        "id": "string",
        "employeeId": "string",
        "leaveType": "casual|sick|earned|maternity|paternity",
        "startDate": "ISO date",
        "endDate": "ISO date",
        "days": "number",
        "reason": "string",
        "status": "pending|approved|rejected",
        "appliedDate": "ISO date",
        "approvedBy": "string",
        "approvedDate": "ISO date",
        "remarks": "string"
      }
    ]
  }
}
```

### 4.2 Apply for Leave
**POST** `/leaves`

**Headers:** Authorization required

**Request Body:**
```json
{
  "employeeId": "string",
  "leaveType": "casual|sick|earned|maternity|paternity",
  "startDate": "ISO date",
  "endDate": "ISO date",
  "reason": "string"
}
```

### 4.3 Approve/Reject Leave
**PUT** `/leaves/:id/status`

**Headers:** Authorization required (manager/hr_admin/admin only)

**Request Body:**
```json
{
  "status": "approved|rejected",
  "remarks": "string"
}
```

### 4.4 Get Leave Balance
**GET** `/leaves/balance/:employeeId`

**Headers:** Authorization required

**Response:**
```json
{
  "success": true,
  "data": {
    "employeeId": "string",
    "leaveBalances": [
      {
        "leaveType": "casual",
        "total": 12,
        "used": 5,
        "remaining": 7
      },
      {
        "leaveType": "sick",
        "total": 10,
        "used": 2,
        "remaining": 8
      }
    ]
  }
}
```

### 4.5 Cancel Leave
**DELETE** `/leaves/:id`

**Headers:** Authorization required

---

## 5. Payroll APIs

### 5.1 Get Payslips
**GET** `/payroll/payslips`

**Headers:** Authorization required

**Query Parameters:**
- `employeeId` (string, optional)
- `month` (number, optional)
- `year` (number, optional)

**Response:**
```json
{
  "success": true,
  "data": {
    "payslips": [
      {
        "id": "string",
        "employeeId": "string",
        "month": 11,
        "year": 2024,
        "basicSalary": 50000,
        "allowances": {
          "hra": 15000,
          "da": 5000,
          "transport": 2000,
          "medical": 1500
        },
        "deductions": {
          "pf": 6000,
          "tax": 8000,
          "insurance": 1000
        },
        "grossSalary": 73500,
        "netSalary": 58500,
        "paymentDate": "ISO date",
        "status": "paid|pending"
      }
    ]
  }
}
```

### 5.2 Generate Payslip
**POST** `/payroll/payslips`

**Headers:** Authorization required (hr_admin/admin only)

**Request Body:**
```json
{
  "employeeId": "string",
  "month": 11,
  "year": 2024,
  "basicSalary": 50000,
  "allowances": {
    "hra": 15000,
    "da": 5000,
    "transport": 2000,
    "medical": 1500
  },
  "deductions": {
    "pf": 6000,
    "tax": 8000,
    "insurance": 1000
  }
}
```

### 5.3 Process Payroll Run
**POST** `/payroll/process`

**Headers:** Authorization required (hr_admin/admin only)

**Request Body:**
```json
{
  "month": 11,
  "year": 2024,
  "employeeIds": ["string"]
}
```

---

## 6. Performance Review APIs

### 6.1 Get Reviews
**GET** `/performance/reviews`

**Headers:** Authorization required

**Query Parameters:**
- `employeeId` (string, optional)
- `reviewerId` (string, optional)
- `year` (number, optional)

**Response:**
```json
{
  "success": true,
  "data": {
    "reviews": [
      {
        "id": "string",
        "employeeId": "string",
        "reviewerId": "string",
        "reviewPeriod": "Q1|Q2|Q3|Q4|Annual",
        "year": 2024,
        "ratings": {
          "technical": 4,
          "communication": 5,
          "teamwork": 4,
          "leadership": 3,
          "overall": 4
        },
        "strengths": "string",
        "areasOfImprovement": "string",
        "goals": ["string"],
        "comments": "string",
        "reviewDate": "ISO date",
        "status": "draft|completed"
      }
    ]
  }
}
```

### 6.2 Create Review
**POST** `/performance/reviews`

**Headers:** Authorization required (manager/hr_admin/admin only)

**Request Body:**
```json
{
  "employeeId": "string",
  "reviewPeriod": "Q1|Q2|Q3|Q4|Annual",
  "year": 2024,
  "ratings": {
    "technical": 4,
    "communication": 5,
    "teamwork": 4,
    "leadership": 3
  },
  "strengths": "string",
  "areasOfImprovement": "string",
  "goals": ["string"],
  "comments": "string"
}
```

### 6.3 Update Review
**PUT** `/performance/reviews/:id`

**Headers:** Authorization required (manager/hr_admin/admin only)

---

## 7. Document Management APIs

### 7.1 Get Documents
**GET** `/documents`

**Headers:** Authorization required

**Query Parameters:**
- `employeeId` (string, optional)
- `type` (string, optional)

**Response:**
```json
{
  "success": true,
  "data": {
    "documents": [
      {
        "id": "string",
        "employeeId": "string",
        "title": "string",
        "type": "resume|certificate|id_proof|address_proof|other",
        "fileName": "string",
        "fileUrl": "string",
        "fileSize": "number",
        "uploadedBy": "string",
        "uploadedDate": "ISO date",
        "expiryDate": "ISO date"
      }
    ]
  }
}
```

### 7.2 Upload Document
**POST** `/documents`

**Headers:** Authorization required, Content-Type: multipart/form-data

**Form Data:**
- `employeeId` (string)
- `title` (string)
- `type` (string)
- `file` (file)
- `expiryDate` (ISO date, optional)

### 7.3 Download Document
**GET** `/documents/:id/download`

**Headers:** Authorization required

### 7.4 Delete Document
**DELETE** `/documents/:id`

**Headers:** Authorization required (hr_admin/admin only)

---

## 8. Grievance APIs

### 8.1 Get Grievances
**GET** `/grievances`

**Headers:** Authorization required

**Query Parameters:**
- `employeeId` (string, optional)
- `status` (open|in_progress|resolved|closed, optional)
- `priority` (low|medium|high, optional)

**Response:**
```json
{
  "success": true,
  "data": {
    "grievances": [
      {
        "id": "string",
        "employeeId": "string",
        "title": "string",
        "description": "string",
        "category": "workplace|harassment|discrimination|salary|other",
        "priority": "low|medium|high",
        "status": "open|in_progress|resolved|closed",
        "submittedDate": "ISO date",
        "assignedTo": "string",
        "resolution": "string",
        "resolvedDate": "ISO date"
      }
    ]
  }
}
```

### 8.2 Submit Grievance
**POST** `/grievances`

**Headers:** Authorization required

**Request Body:**
```json
{
  "employeeId": "string",
  "title": "string",
  "description": "string",
  "category": "workplace|harassment|discrimination|salary|other",
  "priority": "low|medium|high"
}
```

### 8.3 Update Grievance Status
**PUT** `/grievances/:id/status`

**Headers:** Authorization required (hr_admin/admin only)

**Request Body:**
```json
{
  "status": "in_progress|resolved|closed",
  "assignedTo": "string",
  "resolution": "string"
}
```

---

## 9. Organization Structure APIs

### 9.1 Departments

#### Get All Departments
**GET** `/organization/departments`

**Response:**
```json
{
  "success": true,
  "data": {
    "departments": [
      {
        "id": "string",
        "name": "string",
        "code": "string",
        "headOfDepartment": "string",
        "employeeCount": "number",
        "description": "string"
      }
    ]
  }
}
```

#### Create Department
**POST** `/organization/departments`

**Headers:** Authorization required (admin only)

**Request Body:**
```json
{
  "name": "string",
  "code": "string",
  "headOfDepartment": "string",
  "description": "string"
}
```

### 9.2 Designations

#### Get All Designations
**GET** `/organization/designations`

**Response:**
```json
{
  "success": true,
  "data": {
    "designations": [
      {
        "id": "string",
        "title": "string",
        "level": "junior|mid|senior|lead|manager|director",
        "department": "string",
        "description": "string"
      }
    ]
  }
}
```

#### Create Designation
**POST** `/organization/designations`

**Headers:** Authorization required (admin only)

### 9.3 Grades

#### Get All Grades
**GET** `/organization/grades`

**Response:**
```json
{
  "success": true,
  "data": {
    "grades": [
      {
        "id": "string",
        "name": "string",
        "level": "number",
        "minSalary": "number",
        "maxSalary": "number",
        "benefits": ["string"]
      }
    ]
  }
}
```

---

## 10. Reports & Analytics APIs

### 10.1 Dashboard Statistics
**GET** `/reports/dashboard`

**Headers:** Authorization required

**Response:**
```json
{
  "success": true,
  "data": {
    "totalEmployees": 150,
    "activeEmployees": 145,
    "departmentCount": 8,
    "todayAttendance": {
      "present": 140,
      "absent": 5,
      "onLeave": 5
    },
    "pendingLeaves": 12,
    "pendingGrievances": 3,
    "upcomingReviews": 8
  }
}
```

### 10.2 Attendance Report
**GET** `/reports/attendance`

**Headers:** Authorization required (manager/hr_admin/admin only)

**Query Parameters:**
- `startDate` (ISO date)
- `endDate` (ISO date)
- `department` (string, optional)

### 10.3 Leave Report
**GET** `/reports/leaves`

**Headers:** Authorization required (hr_admin/admin only)

**Query Parameters:**
- `year` (number)
- `month` (number, optional)
- `department` (string, optional)

### 10.4 Payroll Report
**GET** `/reports/payroll`

**Headers:** Authorization required (hr_admin/admin only)

**Query Parameters:**
- `year` (number)
- `month` (number)

---

## 11. User Management APIs

### 11.1 Get All Users
**GET** `/users`

**Headers:** Authorization required (admin only)

**Response:**
```json
{
  "success": true,
  "data": {
    "users": [
      {
        "id": "string",
        "username": "string",
        "email": "string",
        "role": "admin|hr_admin|manager|employee",
        "employeeId": "string",
        "isActive": "boolean",
        "lastLogin": "ISO datetime",
        "createdAt": "ISO datetime"
      }
    ]
  }
}
```

### 11.2 Create User
**POST** `/users`

**Headers:** Authorization required (admin only)

**Request Body:**
```json
{
  "username": "string",
  "email": "string",
  "password": "string",
  "role": "admin|hr_admin|manager|employee",
  "employeeId": "string"
}
```

### 11.3 Update User Role
**PUT** `/users/:id/role`

**Headers:** Authorization required (admin only)

**Request Body:**
```json
{
  "role": "admin|hr_admin|manager|employee"
}
```

### 11.4 Deactivate User
**PUT** `/users/:id/deactivate`

**Headers:** Authorization required (admin only)

### 11.5 Get Audit Logs
**GET** `/users/audit-logs`

**Headers:** Authorization required (admin only)

**Query Parameters:**
- `userId` (string, optional)
- `action` (string, optional)
- `startDate` (ISO date, optional)
- `endDate` (ISO date, optional)

**Response:**
```json
{
  "success": true,
  "data": {
    "logs": [
      {
        "id": "string",
        "userId": "string",
        "action": "string",
        "resource": "string",
        "details": "object",
        "ipAddress": "string",
        "timestamp": "ISO datetime"
      }
    ]
  }
}
```

---

## Security Considerations

1. **Password Hashing:** Use bcrypt with salt rounds of 10+
2. **JWT Tokens:** 
   - Access token expiry: 1 hour
   - Refresh token expiry: 7 days
3. **Rate Limiting:** Implement rate limiting on all endpoints
4. **Input Validation:** Validate all inputs using express-validator or Joi
5. **CORS:** Configure CORS properly for frontend domain
6. **File Upload:** 
   - Validate file types and sizes
   - Scan for malware
   - Store in secure location (AWS S3, MongoDB GridFS)
7. **SQL Injection Prevention:** Use Mongoose properly (parameterized queries)
8. **XSS Prevention:** Sanitize all user inputs
9. **HTTPS:** Use HTTPS in production
10. **Environment Variables:** Store sensitive data in .env file

---

## Error Handling

Implement consistent error handling:

```javascript
// Example error handler middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  
  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Internal Server Error',
    details: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});
```

---

## Testing Requirements

1. **Unit Tests:** Test individual functions and methods
2. **Integration Tests:** Test API endpoints
3. **Authentication Tests:** Test JWT token generation and validation
4. **Authorization Tests:** Test role-based access control
5. **Database Tests:** Test CRUD operations
6. **Load Tests:** Test API performance under load

---

## Deployment Checklist

- [ ] Set up MongoDB Atlas or local MongoDB
- [ ] Configure environment variables
- [ ] Set up HTTPS/SSL certificates
- [ ] Configure CORS for frontend domain
- [ ] Set up logging (Winston, Morgan)
- [ ] Configure rate limiting
- [ ] Set up monitoring (PM2, New Relic)
- [ ] Configure backup strategy for database
- [ ] Set up CI/CD pipeline
- [ ] Document API with Swagger/OpenAPI

---

## Additional Notes

1. All dates should be stored in ISO 8601 format
2. All monetary values should be stored as numbers (not strings)
3. Implement soft delete for critical data (employees, documents)
4. Log all critical operations for audit trail
5. Implement data backup and recovery procedures
6. Follow GDPR/data protection regulations for employee data