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
