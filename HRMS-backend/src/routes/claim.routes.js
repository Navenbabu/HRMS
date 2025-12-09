import express from 'express';
import {
  getClaimsApprovals,
  getClaimsAdmin,
  approveClaim,
  getCategories,
  createClaim,
  deleteClaim,
  getClaimById,
  getClaims,
  markAsPaid,
  rejectClaim,
  submitClaim,
  updateClaim
} from '../controllers/claim.controller.js';
import authenticate from '../middleware/auth.middleware.js';
import authorize from '../middleware/role.middleware.js';
import upload from '../middleware/upload.middleware.js';

const router = express.Router();

router.use(authenticate);

router.get('/', getClaims);
router.get('/categories/list', getCategories);
router.get('/approvals', authorize('manager', 'hr_admin', 'admin'), getClaimsApprovals);
router.get('/admin', authorize('hr_admin', 'admin'), getClaimsAdmin);
router.get('/:id', getClaimById);
router.post('/', upload.array('receipts', 5), createClaim);
router.put('/:id', upload.array('receipts', 5), updateClaim);
router.put('/:id/submit', submitClaim);
router.put('/:id/approve', authorize('manager', 'hr_admin', 'admin'), approveClaim);
router.put('/:id/reject', authorize('manager', 'hr_admin', 'admin'), rejectClaim);
router.put('/:id/mark-paid', authorize('hr_admin', 'admin'), markAsPaid);
router.delete('/:id', deleteClaim);

export default router;

