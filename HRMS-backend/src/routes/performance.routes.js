import express from 'express';
import * as performanceController from '../controllers/performance.controller.js';
import authenticate from '../middleware/auth.middleware.js';
import authorize from '../middleware/role.middleware.js';

const router = express.Router();

// Protect all routes
router.use(authenticate);

// --- Cycles (Admin) ---
router.post('/cycles', authorize('admin', 'hr_admin'), performanceController.createCycle);
router.get('/cycles', performanceController.getCycles);
router.get('/cycles/active', performanceController.getActiveCycle);
router.put('/cycles/:id/status', authorize('admin', 'hr_admin'), performanceController.updateCycleStatus);
router.get('/cycles/:id/reviews', authorize('admin', 'hr_admin'), performanceController.getAllCycleReviews);

// --- Goals ---
router.post('/goals', performanceController.addGoal);
router.get('/goals', performanceController.getMyGoals);
router.put('/goals/:id', performanceController.updateGoal);
router.delete('/goals/:id', performanceController.deleteGoal);

// --- Reviews ---
router.post('/reviews', authorize('admin', 'hr_admin', 'manager'), performanceController.createReview);
router.get('/reviews/me', performanceController.getMyReview);
router.get('/reviews/:id', authorize('admin', 'hr_admin'), performanceController.getReviewById);
router.put('/reviews/:id/self-assessment', performanceController.updateSelfAssessment);

// Manager specific
router.get('/reviews/team', authorize('manager', 'admin', 'hr_admin'), performanceController.getTeamReviews);
router.put('/reviews/:id/manager-review', authorize('manager', 'admin', 'hr_admin'), performanceController.submitManagerReview);

export default router;
