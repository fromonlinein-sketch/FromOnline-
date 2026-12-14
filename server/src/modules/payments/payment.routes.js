import express from 'express';
import { createRazorpayOrder, verifyRazorpayPayment } from './payment.controller.js';
import { optionalAuth } from '../../middleware/auth.middleware.js';

const router = express.Router();

router.post('/razorpay/create-order', optionalAuth, createRazorpayOrder);
router.post('/razorpay/verify', optionalAuth, verifyRazorpayPayment);

export default router;
