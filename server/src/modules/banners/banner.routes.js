import express from 'express';
import {
  getBanners,
  getAllBannersAdmin,
  createBanner,
  updateBanner,
  deleteBanner,
} from './banner.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { requireAdmin } from '../../middleware/role.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import { validateBanner } from './banner.validation.js';

const router = express.Router();

router.get('/', getBanners);
router.get('/admin/all', authenticate, requireAdmin, getAllBannersAdmin);
router.post('/admin', authenticate, requireAdmin, validate(validateBanner), createBanner);
router.put('/admin/:id', authenticate, requireAdmin, updateBanner);
router.delete('/admin/:id', authenticate, requireAdmin, deleteBanner);

export default router;
