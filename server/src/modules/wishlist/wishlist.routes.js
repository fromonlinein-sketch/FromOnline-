import express from 'express';
import { getWishlist, toggleWishlistItem } from './wishlist.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';

const router = express.Router();

router.get('/', authenticate, getWishlist);
router.post('/toggle', authenticate, toggleWishlistItem);

export default router;
