import {
  createRazorpayOrderViaApi,
  createRazorpayQrCodeViaApi,
  fetchRazorpayQrPaymentsViaApi,
  fetchRazorpayOrderPaymentsViaApi,
  getLiveRazorpayCredentials,
} from '../../config/razorpay.js';
import { ENV } from '../../config/env.js';
import { Order } from '../orders/order.model.js';
import { Cart } from '../cart/cart.model.js';
import { validateAndDecrementStock } from '../products/product.service.js';
import { sendOrderInvoiceEmail } from '../orders/order.service.js';
import { shipOrderWorkflow } from '../shiprocket/shiprocket.service.js';
import { ApiError } from '../../utils/ApiError.js';

const encoder = new TextEncoder();

async function computeHmacSha256Hex(secret, message) {
  const key = await globalThis.crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const signatureBuffer = await globalThis.crypto.subtle.sign('HMAC', key, encoder.encode(message));
  const bytes = new Uint8Array(signatureBuffer);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function timingSafeEqualHex(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function markOrderAsPaid({ order, razorpayOrderId, razorpayPaymentId, razorpaySignature }) {
  if (order.paymentStatus !== 'PAID') {
    await validateAndDecrementStock(order.items);
  }

  order.paymentStatus = 'PAID';
  order.orderStatus = 'placed';
  if (razorpayOrderId) order.paymentDetails.razorpayOrderId = razorpayOrderId;
  if (razorpayPaymentId) order.paymentDetails.razorpayPaymentId = razorpayPaymentId;
  if (razorpaySignature) order.paymentDetails.razorpaySignature = razorpaySignature;

  const alreadyLogged = order.tracking?.statusUpdates?.some(
    (u) => u.status === 'placed' && u.message === 'Payment received & order confirmed'
  );
  if (!alreadyLogged) {
    order.tracking.statusUpdates.push({
      status: 'placed',
      message: 'Payment received & order confirmed',
      timestamp: new Date(),
    });
  }

  await order.save();

  // Clear user's cart in DB once payment is confirmed
  if (order.user) {
    await Cart.updateOne({ user: order.user }, { $set: { items: [] } }).catch(() => {});
  }

  // Auto-create Shiprocket order -> assign AWB -> schedule pickup (never fails customer verification)
  await shipOrderWorkflow(order, { throwOnError: false });

  // Send invoice & confirmation email only after payment is received
  sendOrderInvoiceEmail(order).catch((e) => console.error('Payment invoice email error:', e));

  return order;
}

export const createRazorpayOrderService = async (orderId) => {
  const order = await Order.findById(orderId);
  if (!order) throw new ApiError(404, 'Order not found');
  if (order.paymentMethod !== 'RAZORPAY') {
    throw new ApiError(400, 'Order is not configured for online Razorpay payment');
  }
  if (order.paymentStatus === 'PAID') {
    throw new ApiError(400, 'Order is already paid');
  }

  // Server-calculated amount in paise
  const amountInPaise = Math.round(Number(order.total || 0) * 100);
  if (!Number.isFinite(amountInPaise) || amountInPaise <= 0) {
    throw new ApiError(400, 'Invalid order amount for Razorpay payment');
  }

  const { razorpayOrder, keyId } = await createRazorpayOrderViaApi({
    amountInPaise,
    currency: 'INR',
    receipt: order.orderNumber,
    notes: {
      orderId: String(order._id),
      orderNumber: order.orderNumber,
      customerEmail: order.customerEmail,
    },
  });

  order.paymentDetails.razorpayOrderId = razorpayOrder.id;
  if (order.paymentStatus === 'FAILED') {
    order.paymentStatus = 'PENDING';
  }
  await order.save();

  return {
    razorpayOrderId: razorpayOrder.id,
    amount: razorpayOrder.amount,
    currency: razorpayOrder.currency,
    keyId,
  };
};

export const verifyRazorpayPaymentService = async ({
  orderId,
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature,
}) => {
  if (!orderId || !razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
    throw new ApiError(400, 'Missing Razorpay payment verification parameters');
  }

  const order = await Order.findById(orderId);
  if (!order) throw new ApiError(404, 'Order not found');

  if (
    order.paymentDetails?.razorpayOrderId &&
    order.paymentDetails.razorpayOrderId !== razorpayOrderId
  ) {
    throw new ApiError(400, 'Razorpay order ID mismatch');
  }

  const { keySecret } = getLiveRazorpayCredentials();
  const body = `${razorpayOrderId}|${razorpayPaymentId}`;
  const expectedSignature = await computeHmacSha256Hex(keySecret, body);

  if (!timingSafeEqualHex(expectedSignature, String(razorpaySignature).trim())) {
    if (order.paymentStatus !== 'PAID') {
      order.paymentStatus = 'FAILED';
      await order.save();
    }
    throw new ApiError(400, 'Payment signature verification failed');
  }

  if (order.paymentStatus === 'PAID') {
    return order;
  }

  return markOrderAsPaid({
    order,
    razorpayOrderId,
    razorpayPaymentId,
    razorpaySignature,
  });
};

export const markRazorpayPaymentFailedService = async ({
  orderId,
  razorpayOrderId,
  razorpayPaymentId,
  reason,
}) => {
  if (!orderId) throw new ApiError(400, 'Order ID is required');
  const order = await Order.findById(orderId);
  if (!order) throw new ApiError(404, 'Order not found');

  if (order.paymentStatus === 'PAID') {
    return order;
  }

  order.paymentStatus = 'FAILED';
  if (razorpayOrderId) order.paymentDetails.razorpayOrderId = razorpayOrderId;
  if (razorpayPaymentId) order.paymentDetails.razorpayPaymentId = razorpayPaymentId;
  order.tracking.statusUpdates.push({
    status: 'pending_payment',
    message: reason ? `Payment failed: ${reason}` : 'Online payment failed',
    timestamp: new Date(),
  });
  await order.save();

  return order;
};

export const handleRazorpayWebhookService = async ({ rawBody, signature }) => {
  const webhookSecret = String(ENV.RAZORPAY_WEBHOOK_SECRET || '').trim();
  if (!webhookSecret) {
    throw new ApiError(500, 'RAZORPAY_WEBHOOK_SECRET is not configured');
  }
  if (!rawBody || !signature) {
    throw new ApiError(400, 'Missing webhook payload or signature');
  }

  const expectedSignature = await computeHmacSha256Hex(webhookSecret, rawBody);
  if (!timingSafeEqualHex(expectedSignature, String(signature).trim())) {
    throw new ApiError(400, 'Invalid Razorpay webhook signature');
  }

  const event = JSON.parse(rawBody);
  const eventName = event?.event;
  const paymentEntity = event?.payload?.payment?.entity;
  const orderEntity = event?.payload?.order?.entity;
  const qrEntity = event?.payload?.qr_code?.entity;

  const razorpayOrderId = paymentEntity?.order_id || orderEntity?.id;
  const razorpayQrId = qrEntity?.id || '';
  const razorpayPaymentId = paymentEntity?.id || '';
  const notesOrderId =
    paymentEntity?.notes?.orderId || orderEntity?.notes?.orderId || qrEntity?.notes?.orderId;

  let order = null;
  if (razorpayOrderId) {
    order = await Order.findOne({ 'paymentDetails.razorpayOrderId': razorpayOrderId });
  }
  if (!order && razorpayQrId) {
    order = await Order.findOne({ 'paymentDetails.razorpayQrId': razorpayQrId });
  }
  if (!order && notesOrderId) {
    order = await Order.findById(notesOrderId);
  }
  if (!order) {
    return { received: true, matched: false };
  }

  if (eventName === 'payment.captured' || eventName === 'order.paid' || eventName === 'qr_code.credited') {
    if (order.paymentStatus !== 'PAID') {
      await markOrderAsPaid({
        order,
        razorpayOrderId: razorpayOrderId || order.paymentDetails?.razorpayOrderId,
        razorpayPaymentId,
        razorpaySignature: order.paymentDetails?.razorpaySignature || 'webhook_verified',
      });
    }
    return { received: true, matched: true, status: 'PAID' };
  }

  if (eventName === 'payment.failed') {
    if (order.paymentStatus !== 'PAID') {
      order.paymentStatus = 'FAILED';
      if (razorpayPaymentId) order.paymentDetails.razorpayPaymentId = razorpayPaymentId;
      const reason = paymentEntity?.error_description || paymentEntity?.error_reason || 'Payment failed';
      order.tracking.statusUpdates.push({
        status: 'pending_payment',
        message: `Payment failed (webhook): ${reason}`,
        timestamp: new Date(),
      });
      await order.save();
    }
    return { received: true, matched: true, status: 'FAILED' };
  }

  return { received: true, matched: true, ignoredEvent: eventName };
};

export const createRazorpayQrService = async (orderId) => {
  const order = await Order.findById(orderId);
  if (!order) throw new ApiError(404, 'Order not found');
  if (order.paymentMethod !== 'RAZORPAY') {
    throw new ApiError(400, 'Order is not configured for online Razorpay payment');
  }
  if (order.paymentStatus === 'PAID') {
    throw new ApiError(400, 'Order is already paid');
  }

  const amountInPaise = Math.round(Number(order.total || 0) * 100);
  if (!Number.isFinite(amountInPaise) || amountInPaise <= 0) {
    throw new ApiError(400, 'Invalid order amount for Razorpay QR');
  }

  const { qrCode } = await createRazorpayQrCodeViaApi({ amountInPaise, order });

  order.paymentDetails.razorpayQrId = qrCode.id;
  if (order.paymentStatus === 'FAILED') {
    order.paymentStatus = 'PENDING';
  }
  await order.save();

  return {
    qrId: qrCode.id,
    imageUrl: qrCode.image_url,
    amount: amountInPaise,
    closeBy: qrCode.close_by,
  };
};

export const checkRazorpayQrStatusService = async (orderId) => {
  const order = await Order.findById(orderId);
  if (!order) throw new ApiError(404, 'Order not found');

  if (order.paymentStatus === 'PAID') {
    return { paid: true, order };
  }

  const qrId = order.paymentDetails?.razorpayQrId;
  if (!qrId) {
    return { paid: false, paymentStatus: order.paymentStatus };
  }

  const payments = await fetchRazorpayQrPaymentsViaApi(qrId);
  const successfulPayment = payments.find(
    (p) => p.status === 'captured' || p.status === 'authorized'
  );

  if (successfulPayment) {
    const updatedOrder = await markOrderAsPaid({
      order,
      razorpayOrderId: successfulPayment.order_id || order.paymentDetails?.razorpayOrderId,
      razorpayPaymentId: successfulPayment.id,
      razorpaySignature: 'qr_api_verified',
    });
    return { paid: true, order: updatedOrder };
  }

  return { paid: false, paymentStatus: order.paymentStatus };
};

export const checkRazorpayOrderStatusService = async (orderId) => {
  const order = await Order.findById(orderId);
  if (!order) throw new ApiError(404, 'Order not found');

  if (order.paymentStatus === 'PAID') {
    return { paid: true, order };
  }

  const razorpayOrderId = order.paymentDetails?.razorpayOrderId;
  if (!razorpayOrderId) {
    return { paid: false, paymentStatus: order.paymentStatus };
  }

  const payments = await fetchRazorpayOrderPaymentsViaApi(razorpayOrderId);
  const successfulPayment = payments.find(
    (p) => p.status === 'captured' || p.status === 'authorized'
  );

  if (successfulPayment) {
    const updatedOrder = await markOrderAsPaid({
      order,
      razorpayOrderId,
      razorpayPaymentId: successfulPayment.id,
      razorpaySignature: 'razorpay_api_verified',
    });
    return { paid: true, order: updatedOrder };
  }

  const failedPayment = payments.find((p) => p.status === 'failed');
  if (failedPayment && order.paymentStatus !== 'FAILED') {
    order.paymentStatus = 'FAILED';
    order.paymentDetails.razorpayPaymentId = failedPayment.id;
    await order.save();
  }

  return { paid: false, paymentStatus: order.paymentStatus };
};

function getFrontendBaseUrl(originOrReferer = '') {
  try {
    if (originOrReferer) {
      const parsed = new URL(originOrReferer);
      if (parsed.hostname === 'fromonline.in' || parsed.hostname === 'www.fromonline.in') {
        return `${parsed.protocol}//${parsed.host}`;
      }
    }
  } catch {
    // ignore invalid URL
  }
  const siteUrl = String(ENV.SITE_URL || '').trim().replace(/\/+$/, '');
  if (siteUrl && siteUrl.includes('fromonline.in')) return siteUrl;
  return 'https://fromonline.in';
}

export const handleRazorpayCallbackService = async (payload = {}, originOrReferer = '') => {
  const frontendUrl = getFrontendBaseUrl(originOrReferer);

  const razorpayOrderId =
    payload.razorpay_order_id ||
    payload['error[metadata][order_id]'] ||
    payload?.error?.metadata?.order_id ||
    '';
  const razorpayPaymentId =
    payload.razorpay_payment_id ||
    payload['error[metadata][payment_id]'] ||
    payload?.error?.metadata?.payment_id ||
    '';
  const razorpaySignature = payload.razorpay_signature || '';
  const errorDescription =
    payload['error[description]'] ||
    payload?.error?.description ||
    payload['error[reason]'] ||
    payload?.error?.reason ||
    '';

  let order = null;
  if (razorpayOrderId) {
    order = await Order.findOne({ 'paymentDetails.razorpayOrderId': razorpayOrderId });
  }

  // Handle explicit Razorpay error callback
  if (errorDescription || !razorpaySignature || !razorpayPaymentId) {
    if (order && order.paymentStatus !== 'PAID') {
      order.paymentStatus = 'FAILED';
      if (razorpayPaymentId) order.paymentDetails.razorpayPaymentId = razorpayPaymentId;
      order.tracking.statusUpdates.push({
        status: 'pending_payment',
        message: errorDescription ? `Payment failed: ${errorDescription}` : 'Payment cancelled or failed',
        timestamp: new Date(),
      });
      await order.save();
    }
    const orderQuery = order ? `?order=${encodeURIComponent(String(order._id))}` : '';
    return `${frontendUrl}/payment-failed${orderQuery}`;
  }

  if (!order) {
    return `${frontendUrl}/payment-failed`;
  }

  // Idempotent: if already PAID, redirect straight to thank-you
  if (order.paymentStatus === 'PAID') {
    return `${frontendUrl}/thank-you?order=${encodeURIComponent(String(order._id))}`;
  }

  const { keySecret } = getLiveRazorpayCredentials();
  const expectedSignature = await computeHmacSha256Hex(
    keySecret,
    `${razorpayOrderId}|${razorpayPaymentId}`
  );

  if (!timingSafeEqualHex(expectedSignature, String(razorpaySignature).trim())) {
    order.paymentStatus = 'FAILED';
    await order.save();
    return `${frontendUrl}/payment-failed?order=${encodeURIComponent(String(order._id))}`;
  }

  await markOrderAsPaid({
    order,
    razorpayOrderId,
    razorpayPaymentId,
    razorpaySignature,
  });

  return `${frontendUrl}/thank-you?order=${encodeURIComponent(String(order._id))}`;
};
