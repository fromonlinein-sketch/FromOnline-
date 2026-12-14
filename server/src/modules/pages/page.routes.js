import express from 'express';
import {
  getPages,
  getPageBySlug,
  getAllPagesAdmin,
  createPage,
  updatePage,
  deletePage,
} from './page.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { requireAdmin } from '../../middleware/role.middleware.js';

const router = express.Router();

router.get('/', getPages);
router.get('/:slug', getPageBySlug);

router.get('/admin/all', authenticate, requireAdmin, getAllPagesAdmin);
router.post('/admin', authenticate, requireAdmin, createPage);
router.put('/admin/:id', authenticate, requireAdmin, updatePage);
router.delete('/admin/:id', authenticate, requireAdmin, deletePage);

export default router;
