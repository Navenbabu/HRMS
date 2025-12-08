import express from 'express';
import { getGrievances, submitGrievance, updateGrievanceStatus } from '../controllers/grievance.controller.js';
import authenticate from '../middleware/auth.middleware.js';
import authorize from '../middleware/role.middleware.js';

const router = express.Router();

router.use(authenticate);

router.get('/', getGrievances);
router.post('/', submitGrievance);
router.put('/:id/status', authorize('hr_admin', 'admin'), updateGrievanceStatus);

export default router;
