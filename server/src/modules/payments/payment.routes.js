import express from 'express';
import {
  createRazorpayOrder,
  createRazorpayQr,
  checkRazorpayQrStatus,
  checkRazorpayOrderStatus,
  verifyRazorpayPayment,
  markRazorpayPaymentFailed,
  razorpayWebhook,
  razorpayCallback,
} from './payment.controller.js';
import { optionalAuth } from '../../middleware/auth.middleware.js';

const router = express.Router();

router.post('/razorpay/create-order', optionalAuth, createRazorpayOrder);
router.post('/razorpay/create-qr', optionalAuth, createRazorpayQr);
router.get('/razorpay/qr-status/:orderId', optionalAuth, checkRazorpayQrStatus);
router.get('/razorpay/status/:orderId', optionalAuth, checkRazorpayOrderStatus);
router.post('/razorpay/verify', optionalAuth, verifyRazorpayPayment);
router.post('/razorpay/fail', optionalAuth, markRazorpayPaymentFailed);
router.post('/razorpay/callback', razorpayCallback);
router.post('/razorpay/webhook', razorpayWebhook);

export default router;
