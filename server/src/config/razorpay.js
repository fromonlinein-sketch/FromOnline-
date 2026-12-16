import Razorpay from 'razorpay';
import { ENV } from './env.js';

let razorpayInstance = null;
let configuredSignature = '';

export const getRazorpayClient = () => {
  const { RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET } = ENV;
  if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
    return null;
  }

  const sig = `${RAZORPAY_KEY_ID}:${RAZORPAY_KEY_SECRET}`;
  if (!razorpayInstance || configuredSignature !== sig) {
    try {
      razorpayInstance = new Razorpay({
        key_id: RAZORPAY_KEY_ID,
        key_secret: RAZORPAY_KEY_SECRET,
      });
      configuredSignature = sig;
    } catch (err) {
      console.warn('[Razorpay] Failed to initialize SDK:', err.message);
      return null;
    }
  }

  return razorpayInstance;
};

export default getRazorpayClient();
