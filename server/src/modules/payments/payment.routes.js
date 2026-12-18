import express from 'express';
import {
  createRazorpayOrder,
  verifyRazorpayPayment,
  markRazorpayPaymentFailed,
  razorpayWebhook,
} from './payment.controller.js';
import { optionalAuth } from '../../middleware/auth.middleware.js';

const router = express.Router();

router.post('/razorpay/create-order', optionalAuth, createRazorpayOrder);
router.post('/razorpay/verify', optionalAuth, verifyRazorpayPayment);
router.post('/razorpay/fail', optionalAuth, markRazorpayPaymentFailed);
router.post('/razorpay/webhook', razorpayWebhook);

export default router;
