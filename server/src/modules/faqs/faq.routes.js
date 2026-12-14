import express from 'express';
import {
  getFaqs,
  getAllFaqsAdmin,
  createFaq,
  updateFaq,
  deleteFaq,
} from './faq.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { requireAdmin } from '../../middleware/role.middleware.js';

const router = express.Router();

router.get('/', getFaqs);
router.get('/admin/all', authenticate, requireAdmin, getAllFaqsAdmin);
router.post('/admin', authenticate, requireAdmin, createFaq);
router.put('/admin/:id', authenticate, requireAdmin, updateFaq);
router.delete('/admin/:id', authenticate, requireAdmin, deleteFaq);

export default router;
