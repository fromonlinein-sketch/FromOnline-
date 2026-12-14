import express from 'express';
import { getSiteSettings, updateSiteSettings } from './siteSettings.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { requireAdmin } from '../../middleware/role.middleware.js';

const router = express.Router();

router.get('/', getSiteSettings);
router.put('/admin', authenticate, requireAdmin, updateSiteSettings);

export default router;
