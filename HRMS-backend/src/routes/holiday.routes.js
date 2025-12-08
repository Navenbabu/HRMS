import express from 'express';
import { getHolidays, addHoliday, deleteHoliday } from '../controllers/holiday.controller.js';
import { protect, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();

router.get('/', protect, getHolidays);
router.post('/', protect, authorize('admin', 'hr_admin'), addHoliday);
router.delete('/:id', protect, authorize('admin', 'hr_admin'), deleteHoliday);

export default router;
