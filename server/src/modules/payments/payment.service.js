import crypto from 'crypto';
import { getRazorpayClient } from '../../config/razorpay.js';
import { ENV, isWorkersRuntime } from '../../config/env.js';
import { Order } from '../orders/order.model.js';
import { sendOrderInvoiceEmail } from '../orders/order.service.js';
import { shipOrderWorkflow } from '../shiprocket/shiprocket.service.js';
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
    const status = res.status === 401 ? 401 : 500;
    throw new ApiError(status, data?.error?.description || 'Razorpay order creation failed');
  }
  return data;
};

const safeSignatureMatch = (expected, actual) => {
  const expectedBuf = Buffer.from(String(expected), 'utf8');
  const actualBuf = Buffer.from(String(actual), 'utf8');
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
};

export const createRazorpayOrderService = async (orderId) => {
  const order = await Order.findById(orderId);
  if (!order) throw new ApiError(404, 'Order not found');

  const amountInPaise = Math.round(Number(order.total) * 100);
  if (!Number.isFinite(amountInPaise) || amountInPaise < 100) {
    throw new ApiError(400, 'Minimum payment amount is ₹1 (100 paise)');
  }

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

    let razorpayOrder;
    try {
      razorpayOrder =
        isWorkersRuntime() || !razorpay
          ? await createRazorpayOrderViaFetch(payload)
          : await razorpay.orders.create(payload);
    } catch (err) {
      if (err instanceof ApiError) throw err;
      const status = err?.statusCode === 401 ? 401 : 500;
      const msg = err?.error?.description || err?.message || 'Razorpay order creation failed';
      throw new ApiError(status, msg);
    }

    order.paymentDetails.razorpayOrderId = razorpayOrder.id;
    await order.save();

    return {
      order_id: razorpayOrder.id,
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
    order_id: simulatedOrderId,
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
  if (!orderId || !razorpayOrderId || !razorpayPaymentId) {
    throw new ApiError(400, 'orderId, razorpayOrderId, and razorpayPaymentId are required');
  }

  const order = await Order.findById(orderId);
  if (!order) throw new ApiError(404, 'Order not found');

  if (
    order.paymentDetails?.razorpayOrderId &&
    order.paymentDetails.razorpayOrderId !== razorpayOrderId
  ) {
    throw new ApiError(400, 'Razorpay order ID mismatch for this order');
  }

  // If in live/test mode with secret key
  if (ENV.RAZORPAY_KEY_SECRET && ENV.RAZORPAY_KEY_SECRET !== 'rzp_test_secret_placeholder') {
    if (!razorpaySignature) {
      throw new ApiError(400, 'razorpaySignature is required');
    }

    const body = `${razorpayOrderId}|${razorpayPaymentId}`;
    const expectedSignature = crypto
      .createHmac('sha256', ENV.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest('hex');

    if (!safeSignatureMatch(expectedSignature, razorpaySignature)) {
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

  // Auto-create Shiprocket order -> assign AWB -> schedule pickup (never fails customer verification)
  await shipOrderWorkflow(order, { throwOnError: false });

  // Send invoice & confirmation email only after payment is received
  sendOrderInvoiceEmail(order).catch((e) => console.error('Payment invoice email error:', e));

  return order;
};
