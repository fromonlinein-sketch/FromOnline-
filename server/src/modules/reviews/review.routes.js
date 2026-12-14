import express from 'express';
import {
  getReviews,
  submitReview,
  getAllReviewsAdmin,
  toggleReviewStatus,
  deleteReview,
} from './review.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { requireAdmin } from '../../middleware/role.middleware.js';

const router = express.Router();

router.get('/', getReviews);
router.post('/', submitReview);

router.get('/admin/all', authenticate, requireAdmin, getAllReviewsAdmin);
router.patch('/admin/:id', authenticate, requireAdmin, toggleReviewStatus);
router.delete('/admin/:id', authenticate, requireAdmin, deleteReview);

export default router;
