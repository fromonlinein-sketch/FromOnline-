import { ENV } from './env.js';
import { ApiError } from '../utils/ApiError.js';

/**
 * Reads Razorpay credentials at request time (compatible with Cloudflare Workers syncEnv)
 * and enforces live-mode keys only.
 */
export function getLiveRazorpayCredentials() {
  const keyId = String(ENV.RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID || '').trim();
  const keySecret = String(ENV.RAZORPAY_KEY_SECRET || process.env.RAZORPAY_KEY_SECRET || '').trim();

  if (!keyId || !keySecret) {
    const missing = [!keyId && 'RAZORPAY_KEY_ID', !keySecret && 'RAZORPAY_KEY_SECRET']
      .filter(Boolean)
      .join(' & ');
    throw new ApiError(500, `Razorpay live keys are not configured on the server (missing: ${missing}).`);
  }

  if (keyId.startsWith('rzp_test_') || !keyId.startsWith('rzp_live_')) {
    throw new ApiError(500, 'Only Razorpay live mode keys (rzp_live_...) are allowed.');
  }

  return { keyId, keySecret };
}

/**
 * Creates a Razorpay Order using the official REST API via native fetch()
 * (100% compatible with Cloudflare Workers & Node.js).
 */
export async function createRazorpayOrderViaApi({ amountInPaise, currency = 'INR', receipt, notes }) {
  const { keyId, keySecret } = getLiveRazorpayCredentials();
  const authHeader = `Basic ${btoa(`${keyId}:${keySecret}`)}`;

  const response = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      Authorization: authHeader,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount: amountInPaise,
      currency,
      receipt,
      notes,
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    const errMsg = data?.error?.description || data?.error?.reason || 'Failed to create Razorpay order';
    throw new ApiError(response.status >= 400 && response.status < 500 ? response.status : 502, errMsg);
  }

  return { razorpayOrder: data, keyId };
}

/**
 * Creates a single-use fixed-amount Official Razorpay UPI QR Code
 * via Razorpay QR Codes API.
 */
export async function createRazorpayQrCodeViaApi({ amountInPaise, order }) {
  const { keyId, keySecret } = getLiveRazorpayCredentials();
  const authHeader = `Basic ${btoa(`${keyId}:${keySecret}`)}`;

  const closeBy = Math.floor(Date.now() / 1000) + 15 * 60; // 15 minutes expiry
  const response = await fetch('https://api.razorpay.com/v1/payments/qr_codes', {
    method: 'POST',
    headers: {
      Authorization: authHeader,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      type: 'upi_qr',
      name: 'FROM',
      usage: 'single_use',
      fixed_amount: true,
      payment_amount: amountInPaise,
      description: `Order #${order.orderNumber}`,
      close_by: closeBy,
      notes: {
        orderId: String(order._id),
        orderNumber: order.orderNumber,
        customerEmail: order.customerEmail,
      },
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    const errMsg = data?.error?.description || data?.error?.reason || 'Failed to create Razorpay QR code';
    throw new ApiError(response.status >= 400 && response.status < 500 ? response.status : 502, errMsg);
  }

  return { qrCode: data, keyId };
}

/**
 * Checks payments received for a Razorpay QR Code directly from Razorpay API.
 */
export async function fetchRazorpayQrPaymentsViaApi(qrId) {
  const { keyId, keySecret } = getLiveRazorpayCredentials();
  const authHeader = `Basic ${btoa(`${keyId}:${keySecret}`)}`;

  const response = await fetch(`https://api.razorpay.com/v1/payments/qr_codes/${encodeURIComponent(qrId)}/payments`, {
    method: 'GET',
    headers: {
      Authorization: authHeader,
    },
  });

  const data = await response.json();
  if (!response.ok) {
    const errMsg = data?.error?.description || 'Failed to fetch Razorpay QR payments';
    throw new ApiError(response.status >= 400 && response.status < 500 ? response.status : 502, errMsg);
  }

  return data?.items || [];
}

/**
 * Fetches payments for a Razorpay Order ID directly from Razorpay API
 * (used when mobile UPI app redirect suspends or reloads the browser tab).
 */
export async function fetchRazorpayOrderPaymentsViaApi(razorpayOrderId) {
  const { keyId, keySecret } = getLiveRazorpayCredentials();
  const authHeader = `Basic ${btoa(`${keyId}:${keySecret}`)}`;

  const response = await fetch(
    `https://api.razorpay.com/v1/orders/${encodeURIComponent(razorpayOrderId)}/payments`,
    {
      method: 'GET',
      headers: {
        Authorization: authHeader,
      },
    }
  );

  const data = await response.json();
  if (!response.ok) {
    const errMsg = data?.error?.description || 'Failed to fetch Razorpay order payments';
    throw new ApiError(response.status >= 400 && response.status < 500 ? response.status : 502, errMsg);
  }

  return data?.items || [];
}
