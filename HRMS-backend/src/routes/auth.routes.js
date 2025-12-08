import express from 'express';
import { login, logout, changePassword, resetAdmin, debugUsers } from '../controllers/auth.controller.js';
import authenticate from '../middleware/auth.middleware.js';

const router = express.Router();

router.post('/login', login);
router.post('/logout', authenticate, logout);
router.post('/change-password', authenticate, changePassword);
router.post('/reset-admin', resetAdmin); // Temporary endpoint
router.get('/debug-users', debugUsers); // Temporary debug endpoint

export default router;
