import express from 'express';
import {
  getProfile,
  updateProfile,
  getAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
  getAllCustomers,
  toggleUserStatus,
} from './user.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { requireAdmin } from '../../middleware/role.middleware.js';
import { validate } from '../../middleware/validate.middleware.js';
import { validateUserUpdate, validateAddress } from './user.validation.js';

const router = express.Router();

// Customer profile & addresses
router.get('/profile', authenticate, getProfile);
router.put('/profile', authenticate, validate(validateUserUpdate), updateProfile);
router.get('/addresses', authenticate, getAddresses);
router.post('/addresses', authenticate, validate(validateAddress), addAddress);
router.put('/addresses/:addressId', authenticate, validate(validateAddress), updateAddress);
router.delete('/addresses/:addressId', authenticate, deleteAddress);

// Admin customer management
router.get('/admin/customers', authenticate, requireAdmin, getAllCustomers);
router.patch('/admin/customers/:id/toggle-status', authenticate, requireAdmin, toggleUserStatus);

export default router;
