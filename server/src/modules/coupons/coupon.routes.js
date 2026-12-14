import express from 'express';
import {
  validateCoupon,
  getAllCouponsAdmin,
  createCoupon,
  updateCoupon,
  deleteCoupon,
} from './coupon.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { requireAdmin } from '../../middleware/role.middleware.js';

const router = express.Router();

router.post('/validate', validateCoupon);

router.get('/admin/all', authenticate, requireAdmin, getAllCouponsAdmin);
router.post('/admin', authenticate, requireAdmin, createCoupon);
router.put('/admin/:id', authenticate, requireAdmin, updateCoupon);
router.delete('/admin/:id', authenticate, requireAdmin, deleteCoupon);

export default router;
