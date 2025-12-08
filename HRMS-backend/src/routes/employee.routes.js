import express from 'express';
import { 
  getEmployees, 
  getEmployeeById, 
  createEmployee, 
  updateEmployee, 
  deleteEmployee,
  getMyProfile,
  updateMyProfile,
  uploadProfilePhoto
} from '../controllers/employee.controller.js';
import authenticate from '../middleware/auth.middleware.js';
import authorize from '../middleware/role.middleware.js';
import upload from '../middleware/upload.middleware.js';

const router = express.Router();

router.use(authenticate);

// Profile endpoints (must come before /:id route)
router.get('/me', getMyProfile);
router.put('/me', updateMyProfile);
router.post('/me/photo', upload.single('photo'), uploadProfilePhoto);

// Admin endpoints
router.get('/', getEmployees);
router.get('/:id', getEmployeeById);
router.post('/', authorize('admin', 'hr_admin'), createEmployee);
router.put('/:id', authorize('admin', 'hr_admin'), updateEmployee);
router.delete('/:id', authorize('admin'), deleteEmployee);

export default router;
