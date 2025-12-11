import express from 'express';
import protect from '../middleware/auth.middleware.js';
import authorize from '../middleware/role.middleware.js';
import * as performanceTaskController from '../controllers/performanceTask.controller.js';

const router = express.Router();

router.use(protect);

// Tasks (Admin/Manager)
router.post('/tasks', authorize('admin', 'manager'), performanceTaskController.createTask);
router.get('/tasks', authorize('admin', 'manager'), performanceTaskController.getTasks);
router.get('/tasks/:id', authorize('admin', 'manager'), performanceTaskController.getTaskById);
router.post('/tasks/:id/assign', authorize('admin', 'manager'), performanceTaskController.assignTask);
router.get('/assignees', authorize('admin', 'manager'), performanceTaskController.getTaskAssignees);

// Goals (Employee)
router.get('/goals', performanceTaskController.getMyGoals);
router.get('/goals/:id', performanceTaskController.getGoalById); // New
router.patch('/goals/:id/progress', performanceTaskController.updateGoalProgress);
router.post('/goals/:id/submit', performanceTaskController.submitGoal);

// Goals (Manager Review)
router.get('/goals/team', authorize('admin', 'manager'), performanceTaskController.getTeamGoals); // Manager views team's goals
router.post('/goals/:id/review', authorize('admin', 'manager'), performanceTaskController.reviewGoal);

export default router;
