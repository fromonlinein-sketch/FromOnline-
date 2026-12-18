import crypto from 'crypto';
import razorpay from '../../config/razorpay.js';
import { ENV } from '../../config/env.js';
import { Order } from '../orders/order.model.js';
import { sendOrderInvoiceEmail } from '../orders/order.service.js';
<<<<<<< HEAD
import { validateAndDecrementStock } from '../products/product.service.js';
=======
import { shipOrderWorkflow } from '../shiprocket/shiprocket.service.js';
>>>>>>> 2a9ff27e24390b038884854996b7fc48eec0ae13
import { ApiError } from '../../utils/ApiError.js';

export const createRazorpayOrderService = async (orderId) => {
  const order = await Order.findById(orderId);
  if (!order) throw new ApiError(404, 'Order not found');

  const amountInPaise = Math.round(order.total * 100);

  // If Razorpay SDK is configured with live/test API keys
  if (razorpay && ENV.RAZORPAY_KEY_ID !== 'rzp_test_placeholder') {
    const razorpayOrder = await razorpay.orders.create({
      amount: amountInPaise,
      currency: 'INR',
      receipt: order.orderNumber,
      notes: {
        orderId: String(order._id),
        customerEmail: order.customerEmail,
      },
    });

    order.paymentDetails.razorpayOrderId = razorpayOrder.id;
    await order.save();

    return {
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      keyId: ENV.RAZORPAY_KEY_ID,
    };
  }

  // Simulated test mode if keys are placeholders
  const simulatedOrderId = `order_sim_${Date.now()}`;
  order.paymentDetails.razorpayOrderId = simulatedOrderId;
  await order.save();

  return {
    razorpayOrderId: simulatedOrderId,
    amount: amountInPaise,
    currency: 'INR',
    keyId: ENV.RAZORPAY_KEY_ID,
    isSimulated: true,
  };
};

export const verifyRazorpayPaymentService = async ({
  orderId,
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature,
}) => {
  const order = await Order.findById(orderId);
  if (!order) throw new ApiError(404, 'Order not found');

  // If in live/test mode with secret key
  if (ENV.RAZORPAY_KEY_SECRET && ENV.RAZORPAY_KEY_SECRET !== 'rzp_test_secret_placeholder') {
    const body = `${razorpayOrderId}|${razorpayPaymentId}`;
    const expectedSignature = crypto
      .createHmac('sha256', ENV.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest('hex');

    if (expectedSignature !== razorpaySignature) {
      order.paymentStatus = 'FAILED';
      await order.save();
      throw new ApiError(400, 'Payment signature verification failed');
    }
  }

  // Decrement stock ONLY when payment is verified & not already paid
  if (order.paymentStatus !== 'PAID') {
    await validateAndDecrementStock(order.items);
  }

  // Mark as paid and confirm order ONLY after payment is verified
  order.paymentStatus = 'PAID';
  order.orderStatus = 'placed';
  order.paymentDetails.razorpayOrderId = razorpayOrderId;
  order.paymentDetails.razorpayPaymentId = razorpayPaymentId;
  order.paymentDetails.razorpaySignature = razorpaySignature || 'simulated_sig';
  order.tracking.statusUpdates.push({
    status: 'placed',
    message: 'Payment received & order confirmed',
    timestamp: new Date(),
  });
  await order.save();

  // Auto-create Shiprocket order -> assign AWB -> schedule pickup (never fails customer verification)
  await shipOrderWorkflow(order, { throwOnError: false });

  // Send invoice & confirmation email only after payment is received
  sendOrderInvoiceEmail(order).catch((e) => console.error('Payment invoice email error:', e));

  return order;
};
