import express from 'express';
import {
  checkIn,
  checkOut,
  getMyAttendance,
  getAttendanceSummary,
  getTodayStatus,
  getTeamAttendance
} from '../controllers/attendance.controller.js';
import authenticate from '../middleware/auth.middleware.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Check-in/Check-out
router.post('/check-in', checkIn);
router.post('/check-out', checkOut);

// Get today's status
router.get('/today', getTodayStatus);

// Get my attendance
router.get('/me', getMyAttendance);

// Get summary (for dashboard)
router.get('/summary', getAttendanceSummary);

// Get team attendance (for managers/admins)
router.get('/team', getTeamAttendance);

export default router;
