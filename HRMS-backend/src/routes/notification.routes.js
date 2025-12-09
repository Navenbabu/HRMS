import express from 'express';
import {
  getNotifications,
  getUnreadCount,
  markNotificationRead,
  markAllRead
} from '../controllers/notification.controller.js';
import authenticate from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(authenticate);

router.get('/', getNotifications);
router.get('/unread-count', getUnreadCount);
router.post('/:id/read', markNotificationRead);
router.post('/mark-all-read', markAllRead);

export default router;


