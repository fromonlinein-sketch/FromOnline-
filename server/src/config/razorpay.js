import Razorpay from 'razorpay';
import { ENV } from './env.js';

let razorpay = null;

if (ENV.RAZORPAY_KEY_ID && ENV.RAZORPAY_KEY_SECRET) {
  try {
    razorpay = new Razorpay({
      key_id: ENV.RAZORPAY_KEY_ID,
      key_secret: ENV.RAZORPAY_KEY_SECRET,
    });
  } catch (err) {
    console.warn('[Razorpay] Failed to initialize SDK:', err.message);
  }
}

export default razorpay;
