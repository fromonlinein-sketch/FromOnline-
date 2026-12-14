import express from 'express';
import {
  submitEnquiry,
  getAllEnquiriesAdmin,
  updateEnquiry,
  deleteEnquiry,
} from './enquiry.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { requireAdmin } from '../../middleware/role.middleware.js';

const router = express.Router();

router.post('/', submitEnquiry);
router.get('/admin/all', authenticate, requireAdmin, getAllEnquiriesAdmin);
router.patch('/admin/:id', authenticate, requireAdmin, updateEnquiry);
router.delete('/admin/:id', authenticate, requireAdmin, deleteEnquiry);

export default router;
