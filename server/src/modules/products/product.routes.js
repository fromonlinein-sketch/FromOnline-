import express from 'express';
import {
  getProducts,
  getProductBySlug,
  getAllProductsAdmin,
  createProduct,
  updateProduct,
  deleteProduct,
  duplicateProduct,
} from './product.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { requireAdmin } from '../../middleware/role.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import { validateProduct } from './product.validation.js';

const router = express.Router();

// Public routes
router.get('/', getProducts);
router.get('/:slug', getProductBySlug);

// Admin routes
router.get('/admin/all', authenticate, requireAdmin, getAllProductsAdmin);
router.post('/admin', authenticate, requireAdmin, validate(validateProduct), createProduct);
router.post('/admin/:id/duplicate', authenticate, requireAdmin, duplicateProduct);
router.put('/admin/:id', authenticate, requireAdmin, updateProduct);
router.delete('/admin/:id', authenticate, requireAdmin, deleteProduct);

export default router;
