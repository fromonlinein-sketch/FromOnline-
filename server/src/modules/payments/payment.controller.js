import {
  createRazorpayOrderService,
  verifyRazorpayPaymentService,
  markRazorpayPaymentFailedService,
  handleRazorpayWebhookService,
  createRazorpayQrService,
  checkRazorpayQrStatusService,
  checkRazorpayOrderStatusService,
  handleRazorpayCallbackService,
} from './payment.service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const createRazorpayOrder = asyncHandler(async (req, res) => {
  const { orderId } = req.body;
  const data = await createRazorpayOrderService(orderId);
  res.json({ success: true, data });
});

export const createRazorpayQr = asyncHandler(async (req, res) => {
  const { orderId } = req.body;
  const data = await createRazorpayQrService(orderId);
  res.json({ success: true, data });
});

export const checkRazorpayQrStatus = asyncHandler(async (req, res) => {
  const { orderId } = req.params;
  const data = await checkRazorpayQrStatusService(orderId);
  res.json({ success: true, data });
});

export const checkRazorpayOrderStatus = asyncHandler(async (req, res) => {
  const { orderId } = req.params;
  const data = await checkRazorpayOrderStatusService(orderId);
  res.json({ success: true, data });
});

export const verifyRazorpayPayment = asyncHandler(async (req, res) => {
  const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;
  const order = await verifyRazorpayPaymentService({
    orderId,
    razorpayOrderId,
    razorpayPaymentId,
    razorpaySignature,
  });
  res.json({
    success: true,
    message: 'Payment verified successfully. Order confirmed.',
    data: order,
  });
});

export const markRazorpayPaymentFailed = asyncHandler(async (req, res) => {
  const { orderId, razorpayOrderId, razorpayPaymentId, reason } = req.body;
  const order = await markRazorpayPaymentFailedService({
    orderId,
    razorpayOrderId,
    razorpayPaymentId,
    reason,
  });
  res.json({
    success: true,
    message: 'Payment marked as failed.',
    data: order,
  });
});

export const razorpayWebhook = asyncHandler(async (req, res) => {
  const signature = req.headers['x-razorpay-signature'];
  const rawBody = req.rawBody || JSON.stringify(req.body || {});
  const result = await handleRazorpayWebhookService({ rawBody, signature });
  res.json({ success: true, ...result });
});

export const razorpayCallback = asyncHandler(async (req, res) => {
  const originOrReferer = req.headers.origin || req.headers.referer || '';
  const redirectUrl = await handleRazorpayCallbackService(req.body || {}, originOrReferer);
  res.redirect(303, redirectUrl);
});
