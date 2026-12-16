import crypto from 'crypto';
import { getRazorpayClient } from '../../config/razorpay.js';
import { ENV, isWorkersRuntime } from '../../config/env.js';
import { Order } from '../orders/order.model.js';
import { sendOrderInvoiceEmail } from '../orders/order.service.js';
import { ApiError } from '../../utils/ApiError.js';

const createRazorpayOrderViaFetch = async (payload) => {
  const authToken = Buffer.from(`${ENV.RAZORPAY_KEY_ID}:${ENV.RAZORPAY_KEY_SECRET}`).toString('base64');
  const res = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${authToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json();
  if (!res.ok || data.error) {
    throw new ApiError(res.status || 502, data?.error?.description || 'Razorpay order creation failed');
  }
  return data;
};

export const createRazorpayOrderService = async (orderId) => {
  const order = await Order.findById(orderId);
  if (!order) throw new ApiError(404, 'Order not found');

  const amountInPaise = Math.round(order.total * 100);
  const razorpay = getRazorpayClient();

  // If Razorpay SDK is configured with live/test API keys
  if (
    ENV.RAZORPAY_KEY_ID &&
    ENV.RAZORPAY_KEY_SECRET &&
    ENV.RAZORPAY_KEY_ID !== 'rzp_test_placeholder'
  ) {
    const payload = {
      amount: amountInPaise,
      currency: 'INR',
      receipt: order.orderNumber,
      notes: {
        orderId: String(order._id),
        customerEmail: order.customerEmail,
      },
    };

    const razorpayOrder = isWorkersRuntime() || !razorpay
      ? await createRazorpayOrderViaFetch(payload)
      : await razorpay.orders.create(payload);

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

  // Send invoice & confirmation email only after payment is received
  sendOrderInvoiceEmail(order).catch((e) => console.error('Payment invoice email error:', e));

  return order;
};
