import express from 'express';
import {
  getCart,
  addToCart,
  updateCartItemQuantity,
  removeFromCart,
  clearCart,
  syncCart,
} from './cart.controller.js';
import { optionalAuth, authenticate } from '../../middleware/auth.middleware.js';

const router = express.Router();

router.get('/', optionalAuth, getCart);
router.post('/add', optionalAuth, addToCart);
router.put('/item/:variantSku', optionalAuth, updateCartItemQuantity);
router.delete('/item/:variantSku', optionalAuth, removeFromCart);
router.delete('/clear', optionalAuth, clearCart);
router.post('/sync', authenticate, syncCart);

export default router;
