import express from 'express';
import { getDashboardStats } from './dashboard.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { requireAdmin } from '../../middleware/role.middleware.js';

const router = express.Router();

router.get('/stats', authenticate, requireAdmin, getDashboardStats);

export default router;
