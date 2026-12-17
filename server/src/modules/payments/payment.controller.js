import { createRazorpayOrderService, verifyRazorpayPaymentService } from './payment.service.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { ApiError } from '../../utils/ApiError.js';

export const createRazorpayOrder = asyncHandler(async (req, res) => {
  const { orderId } = req.body;
  if (!orderId) {
    throw new ApiError(400, 'orderId is required');
  }
  const data = await createRazorpayOrderService(orderId);
  res.json({ success: true, data });
});

export const verifyRazorpayPayment = asyncHandler(async (req, res) => {
  const {
    orderId,
    razorpayOrderId,
    razorpay_order_id,
    razorpayPaymentId,
    razorpay_payment_id,
    razorpaySignature,
    razorpay_signature,
  } = req.body;

  const order = await verifyRazorpayPaymentService({
    orderId,
    razorpayOrderId: razorpayOrderId || razorpay_order_id,
    razorpayPaymentId: razorpayPaymentId || razorpay_payment_id,
    razorpaySignature: razorpaySignature || razorpay_signature,
  });

  res.json({
    success: true,
    message: 'Payment verified successfully. Order confirmed.',
    data: order,
  });
});
