import express from 'express';
import { getDocuments, uploadDocument, deleteDocument, verifyDocument } from '../controllers/document.controller.js';
import authenticate from '../middleware/auth.middleware.js';
import authorize from '../middleware/role.middleware.js';
import upload from '../middleware/upload.middleware.js';

const router = express.Router();

router.use(authenticate);

router.get('/', getDocuments);
router.post('/', upload.single('file'), uploadDocument);
router.put('/:id/verify', authorize('admin', 'hr_admin'), verifyDocument);
router.delete('/:id', deleteDocument);

export default router;
