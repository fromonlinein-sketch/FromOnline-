import { createRazorpayOrderService, verifyRazorpayPaymentService } from './payment.service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const createRazorpayOrder = asyncHandler(async (req, res) => {
  const { orderId } = req.body;
  const data = await createRazorpayOrderService(orderId);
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
