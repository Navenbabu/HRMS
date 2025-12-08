import express from 'express';
import {
    upsertSalaryStructure,
    getSalaryStructure,
    processPayroll,
    getPayslips
} from '../controllers/payroll.controller.js';
import authenticate from '../middleware/auth.middleware.js';
import authorize from '../middleware/role.middleware.js';

const router = express.Router();

router.use(authenticate);

// Salary Structure
router.post('/structure', authorize('admin', 'hr_admin'), upsertSalaryStructure);
router.get('/structure/:employeeId', authorize('admin', 'hr_admin', 'manager', 'employee'), getSalaryStructure);

// Payroll Processing
router.post('/process', authorize('admin', 'hr_admin'), processPayroll);

// Payslips (Employee accesses own, Admin accesses all)
router.get('/', getPayslips);

export default router;
