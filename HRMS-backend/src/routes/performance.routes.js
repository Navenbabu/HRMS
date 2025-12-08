import express from 'express';
import { getReviews, createReview, updateReview } from '../controllers/performance.controller.js';
import authenticate from '../middleware/auth.middleware.js';
import authorize from '../middleware/role.middleware.js';

const router = express.Router();

router.use(authenticate);

router.get('/reviews', getReviews);
router.post('/reviews', authorize('manager', 'hr_admin', 'admin'), createReview);
router.put('/reviews/:id', authorize('manager', 'hr_admin', 'admin'), updateReview);

export default router;
