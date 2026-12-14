import express from 'express';
import {
  getCategories,
  getCategoryBySlug,
  getAllCategoriesAdmin,
  createCategory,
  updateCategory,
  deleteCategory,
} from './category.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { requireAdmin } from '../../middleware/role.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import { validateCategory } from './category.validation.js';

const router = express.Router();

// Public routes
router.get('/', getCategories);
router.get('/:slug', getCategoryBySlug);

// Admin routes
router.get('/admin/all', authenticate, requireAdmin, getAllCategoriesAdmin);
router.post('/admin', authenticate, requireAdmin, validate(validateCategory), createCategory);
router.put('/admin/:id', authenticate, requireAdmin, updateCategory);
router.delete('/admin/:id', authenticate, requireAdmin, deleteCategory);

export default router;
