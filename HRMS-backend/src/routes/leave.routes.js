import express from 'express';
import {
  getLeaves,
  getLeavesApprovals,
  getLeavesAdmin,
  applyLeave,
  updateLeaveStatus,
  getLeaveBalance,
  cancelLeave,
  getLeaveStats
} from '../controllers/leave.controller.js';
import authenticate from '../middleware/auth.middleware.js';
import authorize from '../middleware/role.middleware.js';

const router = express.Router();

router.use(authenticate);

router.get('/stats', getLeaveStats);
router.get('/approvals', authorize('manager', 'hr_admin', 'admin'), getLeavesApprovals);
router.get('/admin', authorize('hr_admin', 'admin'), getLeavesAdmin);
router.get('/', getLeaves);
router.post('/', applyLeave);
router.put('/:id/status', authorize('manager', 'hr_admin', 'admin'), updateLeaveStatus);
router.get('/balance/:employeeId', getLeaveBalance);
router.delete('/:id', cancelLeave);

export default router;
