import express from 'express';
import { getGrades, createGrade, updateGrade, getDepartments, createDepartment, getDesignations, createDesignation } from '../controllers/organization.controller.js';
import authenticate from '../middleware/auth.middleware.js';
import authorize from '../middleware/role.middleware.js';

const router = express.Router();

router.use(authenticate);

// Grades
router.get('/grades', getGrades);
router.post('/grades', authorize('admin', 'hr_admin'), createGrade);
router.put('/grades/:id', authorize('admin', 'hr_admin'), updateGrade);

// Departments
router.get('/departments', getDepartments);
router.post('/departments', authorize('admin', 'hr_admin'), createDepartment);

// Designations
router.get('/designations', getDesignations);
router.post('/designations', authorize('admin', 'hr_admin'), createDesignation);

export default router;
